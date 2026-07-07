/**
 * Comment controller.
 */
const Comment = require("../models/Comment");
const Post = require("../models/Post");
const Notification = require("../models/Notification");
const { getIO, onlineUsers } = require("../socket/socketServer");
const { sanitizeString } = require("../utils/sanitize");

exports.addComment = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const text = sanitizeString(req.body.text || "", 600);
    if (!text) return res.status(400).json({ message: "Comment cannot be empty" });

    const comment = await Comment.create({
      post: post._id,
      user: req.user._id,
      text,
    });
    post.commentsCount = (post.commentsCount || 0) + 1;
    await post.save();

    const populated = await Comment.findById(comment._id).populate(
      "user",
      "username fullName avatar"
    );

    // Real-time
    const io = getIO();
    io.emit("comment:new", {
      postId: post._id,
      comment: populated,
      commentsCount: post.commentsCount,
    });

    // Notification
    if (post.user.toString() !== req.user._id.toString()) {
      const note = await Notification.create({
        recipient: post.user,
        sender: req.user._id,
        type: "comment",
        post: post._id,
        text,
      });
      const recipientSocket = onlineUsers.get(post.user.toString());
      if (recipientSocket) {
        io.to(recipientSocket).emit("notification:new", {
          _id: note._id,
          type: note.type,
          text,
          sender: {
            _id: req.user._id,
            username: req.user.username,
            fullName: req.user.fullName,
            avatar: req.user.avatar,
          },
          post: post._id,
          createdAt: note.createdAt,
          read: false,
        });
      }
    }

    res.status(201).json({ comment: populated, commentsCount: post.commentsCount });
  } catch (err) {
    next(err);
  }
};

exports.getComments = async (req, res, next) => {
  try {
    const comments = await Comment.find({ post: req.params.postId })
      .sort({ createdAt: -1 })
      .populate("user", "username fullName avatar");
    res.json({ comments });
  } catch (err) {
    next(err);
  }
};

exports.deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: "Comment not found" });
    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not allowed" });
    }

    const post = await Post.findById(comment.post);
    await comment.deleteOne();
    if (post) {
      post.commentsCount = Math.max((post.commentsCount || 1) - 1, 0);
      await post.save();
    }

    const io = getIO();
    io.emit("comment:delete", {
      postId: comment.post,
      commentId: comment._id,
      commentsCount: post ? post.commentsCount : 0,
    });

    res.json({ message: "Deleted", commentsCount: post ? post.commentsCount : 0 });
  } catch (err) {
    next(err);
  }
};

/**
 * Post controller — CRUD, likes, saves.
 */
const Post = require("../models/Post");
const Notification = require("../models/Notification");
const { getIO, onlineUsers } = require("../socket/socketServer");
const { sanitizeString } = require("../utils/sanitize");

// ──────────── Create ────────────
exports.createPost = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Image is required" });
    }
    const caption = sanitizeString(req.body.caption || "", 2200);

    const post = await Post.create({
      user: req.user._id,
      image: { url: req.file.path, publicId: req.file.filename },
      caption,
    });

    const populated = await post.populate("user", "username fullName avatar");
    res.status(201).json({ post: populated });
  } catch (err) {
    next(err);
  }
};

// ──────────── Feed (paginated, newest first) ────────────
exports.getFeed = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit, 10) || 12, 50);
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.userId) filter.user = req.query.userId;

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("user", "username fullName avatar")
        .lean({ virtuals: true }),
      Post.countDocuments(filter),
    ]);

    res.json({
      posts,
      page,
      limit,
      total,
      hasMore: skip + posts.length < total,
    });
  } catch (err) {
    next(err);
  }
};

// ──────────── Single post ────────────
exports.getPostById = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate(
      "user",
      "username fullName avatar"
    );
    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json({ post });
  } catch (err) {
    next(err);
  }
};

// ──────────── Like / Unlike ────────────
exports.toggleLike = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const userId = req.user._id.toString();
    const idx = post.likes.findIndex((id) => id.toString() === userId);
    let liked;
    if (idx === -1) {
      post.likes.push(req.user._id);
      liked = true;
    } else {
      post.likes.splice(idx, 1);
      liked = false;
    }
    await post.save();

    // Real-time broadcast
    const io = getIO();
    const payload = {
      postId: post._id,
      likesCount: post.likes.length,
      likedBy: userId,
    };
    io.emit("post:like", payload);

    // Notification for the post author (skip self-likes)
    if (liked && post.user.toString() !== userId) {
      const note = await Notification.create({
        recipient: post.user,
        sender: req.user._id,
        type: "like",
        post: post._id,
      });
      const recipientSocket = onlineUsers.get(post.user.toString());
      if (recipientSocket) {
        io.to(recipientSocket).emit("notification:new", {
          _id: note._id,
          type: note.type,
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

    res.json({
      liked,
      likesCount: post.likes.length,
    });
  } catch (err) {
    next(err);
  }
};

// ──────────── Save / Unsave ────────────
exports.toggleSave = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const userId = req.user._id;
    const idx = post.saves.findIndex((id) => id.toString() === userId.toString());
    let saved;
    if (idx === -1) {
      post.saves.push(userId);
      saved = true;
    } else {
      post.saves.splice(idx, 1);
      saved = false;
    }
    await post.save({ validateBeforeSave: false });

    // Sync the user's savedPosts array
    await req.user.constructor.findByIdAndUpdate(userId, {
      [saved ? "$addToSet" : "$pull"]: { savedPosts: post._id },
    });

    res.json({ saved });
  } catch (err) {
    next(err);
  }
};

// ──────────── Delete post (owner only) ────────────
exports.deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not allowed" });
    }
    await post.deleteOne();

    const io = getIO();
    io.emit("post:delete", { postId: post._id });

    res.json({ message: "Deleted" });
  } catch (err) {
    next(err);
  }
};

// ──────────── Saved posts ────────────
exports.getSavedPosts = async (req, res, next) => {
  try {
    const user = await req.user.constructor
      .findById(req.user._id)
      .populate({
        path: "savedPosts",
        populate: { path: "user", select: "username fullName avatar" },
        options: { sort: { createdAt: -1 } },
      });
    res.json({ posts: user.savedPosts || [] });
  } catch (err) {
    next(err);
  }
};

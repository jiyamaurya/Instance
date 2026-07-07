/**
 * User controller — profile, follow/unfollow.
 */
const User = require("../models/User");
const cloudinary = require("../config/cloudinary");
const { getIO, onlineUsers } = require("../socket/socketServer");
const Notification = require("../models/Notification");
const { sanitizeString } = require("../utils/sanitize");

exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findOne({ username: req.params.username.toLowerCase() });
    if (!user) return res.status(404).json({ message: "User not found" });

    const me = req.user?._id?.toString();
    const data = user.toPublicJSON();
    data.isFollowing = me
      ? user.followers.some((id) => id.toString() === me)
      : false;
    data.followersCount = user.followers.length;
    data.followingCount = user.following.length;
    data.postsCount = await require("../models/Post").countDocuments({ user: user._id });
    res.json({ user: data });
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const update = {};
    if (typeof req.body.fullName === "string") {
      update.fullName = sanitizeString(req.body.fullName, 60);
    }
    if (typeof req.body.bio === "string") {
      update.bio = sanitizeString(req.body.bio, 160);
    }

    if (req.file) {
      // Delete old avatar if it was hosted on Cloudinary (has publicId)
      if (req.user.avatar?.publicId) {
        try {
          await cloudinary.uploader.destroy(req.user.avatar.publicId);
        } catch (_) {
          /* swallow — non-fatal */
        }
      }
      update.avatar = { url: req.file.path, publicId: req.file.filename };
    }

    const user = await User.findByIdAndUpdate(req.user._id, update, {
      new: true,
      runValidators: true,
    });
    res.json({ user: user.toPublicJSON() });
  } catch (err) {
    next(err);
  }
};

exports.toggleFollow = async (req, res, next) => {
  try {
    const targetId = req.params.id;
    if (targetId === req.user._id.toString()) {
      return res.status(400).json({ message: "Cannot follow yourself" });
    }
    const target = await User.findById(targetId);
    if (!target) return res.status(404).json({ message: "User not found" });

    const meId = req.user._id;
    const meIdStr = meId.toString();
    const targetIdStr = target._id.toString();

    const alreadyFollowing = target.followers.some((id) => id.toString() === meIdStr);
    if (alreadyFollowing) {
      target.followers = target.followers.filter((id) => id.toString() !== meIdStr);
      await User.findByIdAndUpdate(meId, { $pull: { following: target._id } });
    } else {
      target.followers.push(meId);
      await User.findByIdAndUpdate(meId, { $addToSet: { following: target._id } });

      const note = await Notification.create({
        recipient: target._id,
        sender: meId,
        type: "follow",
      });
      const recipientSocket = onlineUsers.get(targetIdStr);
      if (recipientSocket) {
        const io = getIO();
        io.to(recipientSocket).emit("notification:new", {
          _id: note._id,
          type: "follow",
          sender: {
            _id: meId,
            username: req.user.username,
            fullName: req.user.fullName,
            avatar: req.user.avatar,
          },
          createdAt: note.createdAt,
          read: false,
        });
      }
    }
    await target.save();

    res.json({
      following: !alreadyFollowing,
      followersCount: target.followers.length,
    });
  } catch (err) {
    next(err);
  }
};

exports.searchUsers = async (req, res, next) => {
  try {
    const q = (req.query.q || "").toLowerCase().trim();
    if (!q) return res.json({ users: [] });
    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: "i" } },
        { fullName: { $regex: q, $options: "i" } },
      ],
    })
      .limit(20)
      .select("username fullName avatar");
    res.json({ users });
  } catch (err) {
    next(err);
  }
};

exports.suggestedUsers = async (req, res, next) => {
  try {
    const me = req.user._id;
    const users = await User.find({
      _id: { $ne: me },
      followers: { $ne: me },
    })
      .limit(10)
      .select("username fullName avatar followers");
    res.json({ users });
  } catch (err) {
    next(err);
  }
};

/**
 * Notification controller.
 */
const Notification = require("../models/Notification");

exports.list = async (req, res, next) => {
  try {
    const notes = await Notification.find({ recipient: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("sender", "username fullName avatar")
      .populate("post", "image");
    res.json({ notifications: notes });
  } catch (err) {
    next(err);
  }
};

exports.markRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { recipient: req.user._id, read: false },
      { $set: { read: true } }
    );
    res.json({ message: "Marked as read" });
  } catch (err) {
    next(err);
  }
};

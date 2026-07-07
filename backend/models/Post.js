/**
 * Post model.
 * Each post has one author (User), an image hosted on Cloudinary,
 * a caption, and arrays of user ids for likes and saves.
 */
const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    image: {
      url: { type: String, required: true },
      publicId: { type: String, default: "" },
    },
    caption: { type: String, default: "", maxlength: 2200 },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    commentsCount: { type: Number, default: 0 },
    saves: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

postSchema.index({ createdAt: -1 });

postSchema.virtual("likesCount").get(function () {
  return this.likes?.length || 0;
});

postSchema.set("toJSON", { virtuals: true });
postSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Post", postSchema);

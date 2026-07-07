/**
 * User model.
 *
 * Notes:
 *  - password is `select: false` so it never leaks through `.find()` by default.
 *  - refreshToken is also `select: false`.
 *  - googleId is only present for users who signed up via Google OAuth.
 */
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 20,
      match: /^[a-z0-9_.]+$/,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: /^\S+@\S+\.\S+$/,
    },
    password: {
      type: String,
      required: function () {
        // Local signups need a password; Google-only signups do not.
        return !this.googleId;
      },
      minlength: 6,
      select: false,
    },
    googleId: { type: String, default: null, index: true, sparse: true },
    fullName: { type: String, default: "", maxlength: 60 },
    bio: { type: String, default: "", maxlength: 160 },
    avatar: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    savedPosts: [{ type: mongoose.Schema.Types.ObjectId, ref: "Post" }],
    isVerified: { type: Boolean, default: false },
    refreshToken: { type: String, default: null, select: false },
  },
  { timestamps: true }
);

// Hash password on save (when modified)
userSchema.pre("save", async function (next) {
  if (!this.isModified("password") || !this.password) return next();
  const salt = await bcrypt.genSalt(12); // 12 rounds: above the 10 minimum
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare plaintext password to stored hash
userSchema.methods.comparePassword = async function (candidate) {
  if (!this.password) return false;
  return bcrypt.compare(candidate, this.password);
};

// Public-safe JSON (strip sensitive fields)
userSchema.methods.toPublicJSON = function () {
  return {
    id: this._id,
    username: this.username,
    email: this.email,
    fullName: this.fullName,
    bio: this.bio,
    avatar: this.avatar,
    followers: this.followers,
    following: this.following,
    isVerified: this.isVerified,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model("User", userSchema);

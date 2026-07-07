/**
 * Auth controller.
 *  - signup / login (local)
 *  - logout
 *  - refresh
 *  - delete my account
 *  - google OAuth redirect is handled by passport middleware (see routes)
 */
const User = require("../models/User");
const Post = require("../models/Post");
const Comment = require("../models/Comment");
const Notification = require("../models/Notification");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefresh,
} = require("../utils/generateToken");
const { isEmail, isUsername, isStrongEnoughPassword } = require("../utils/validate");
const { sanitizeString } = require("../utils/sanitize");

const COOKIE_OPTS = (ms) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: ms,
  path: "/",
});

const setAuthCookies = (res, accessToken, refreshToken) => {
  res.cookie("accessToken", accessToken, COOKIE_OPTS(15 * 60 * 1000));
  res.cookie("refreshToken", refreshToken, COOKIE_OPTS(7 * 24 * 60 * 60 * 1000));
};

const cookieClear = (res) => {
  res.clearCookie("accessToken", { path: "/" });
  res.clearCookie("refreshToken", { path: "/" });
};

// ──────────── Signup ────────────
exports.signup = async (req, res, next) => {
  try {
    let { email, password, username, fullName } = req.body || {};
    email = (email || "").toLowerCase().trim();
    username = (username || "").toLowerCase().trim();
    fullName = sanitizeString(fullName || "", 60);

    if (!isEmail(email)) {
      return res.status(400).json({ message: "Invalid email" });
    }
    if (!isUsername(username)) {
      return res
        .status(400)
        .json({ message: "Username must be 3–20 chars (a–z, 0–9, _ .)" });
    }
    if (!isStrongEnoughPassword(password)) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    const exists = await User.findOne({ $or: [{ email }, { username }] });
    if (exists) {
      return res
        .status(409)
        .json({ message: "Email or username already in use" });
    }

    const user = await User.create({ email, username, password, fullName });

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    setAuthCookies(res, accessToken, refreshToken);
    res.status(201).json({ user: user.toPublicJSON() });
  } catch (err) {
    next(err);
  }
};

// ──────────── Login ────────────
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // We need password to compare — explicitly select it
    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+password"
    );
    if (!user || !user.password) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const ok = await user.comparePassword(password);
    if (!ok) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    setAuthCookies(res, accessToken, refreshToken);
    res.json({ user: user.toPublicJSON() });
  } catch (err) {
    next(err);
  }
};

// ──────────── Logout ────────────
exports.logout = async (req, res, next) => {
  try {
    if (req.user?._id) {
      await User.findByIdAndUpdate(req.user._id, { refreshToken: null });
    }
    cookieClear(res);
    res.json({ message: "Logged out" });
  } catch (err) {
    next(err);
  }
};

// ──────────── Refresh token ────────────
exports.refresh = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) return res.status(401).json({ message: "No refresh token" });

    const decoded = verifyRefresh(token);
    const user = await User.findById(decoded.id).select("+refreshToken");
    if (!user || user.refreshToken !== token) {
      cookieClear(res);
      return res.status(401).json({ message: "Refresh token invalid" });
    }

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    setAuthCookies(res, accessToken, refreshToken);
    res.json({ user: user.toPublicJSON() });
  } catch (err) {
    cookieClear(res);
    return res.status(401).json({ message: "Refresh token expired" });
  }
};

// ──────────── Current user ────────────
exports.me = async (req, res) => {
  res.json({ user: req.user.toPublicJSON() });
};

// ──────────── Delete my account ────────────
exports.deleteAccount = async (req, res, next) => {
  try {
    const userId = req.user._id;
    // Cascade delete user's data
    await Post.deleteMany({ user: userId });
    await Comment.deleteMany({ user: userId });
    await Notification.deleteMany({
      $or: [{ recipient: userId }, { sender: userId }],
    });
    await User.updateMany(
      { $or: [{ followers: userId }, { following: userId }] },
      { $pull: { followers: userId, following: userId } }
    );
    await User.findByIdAndDelete(userId);

    cookieClear(res);
    res.json({ message: "Account deleted" });
  } catch (err) {
    next(err);
  }
};

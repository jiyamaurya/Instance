/**
 * Auth routes.
 *
 * GET  /api/auth/me                  — current user
 * POST /api/auth/signup              — local signup
 * POST /api/auth/login               — local login
 * POST /api/auth/logout              — logout (protected)
 * POST /api/auth/refresh             — exchange refresh token for new access
 * DELETE /api/auth/me                — delete my account
 *
 * GET  /api/auth/google              — start Google OAuth
 * GET  /api/auth/google/callback     — Google OAuth callback
 */
const express = require("express");
const passport = require("passport");
const router = express.Router();

const {
  signup,
  login,
  logout,
  refresh,
  me,
  deleteAccount,
} = require("../controllers/authController");
const { protect } = require("../middleware/auth");
const { authLimiter } = require("../middleware/rateLimiter");

router.get("/me", protect, me);
router.post("/signup", authLimiter, signup);
router.post("/login", authLimiter, login);
router.post("/logout", protect, logout);
router.post("/refresh", refresh);
router.delete("/me", protect, deleteAccount);

// ──────────── Google OAuth ────────────
// Start: redirect user to Google's consent screen
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
  })
);

// Callback: passport verifies, controller sets cookies, then redirect to frontend.
router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: `${process.env.CLIENT_URL}/login?error=google_failed`,
  }),
  (req, res) => {
    // passport strategy stored { user, accessToken, refreshToken } on req.user
    const { accessToken, refreshToken } = req.user;

    const cookieOpts = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      path: "/",
    };
    res.cookie("accessToken", accessToken, { ...cookieOpts, maxAge: 15 * 60 * 1000 });
    res.cookie("refreshToken", refreshToken, {
      ...cookieOpts,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // Bounce the browser to a tiny frontend page that handles the rest.
    res.redirect(`${process.env.CLIENT_URL}/auth/google/callback`);
  }
);

module.exports = router;

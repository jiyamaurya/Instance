/**
 * Passport.js — Google OAuth 2.0 strategy.
 *
 * Flow:
 *   GET /api/auth/google          → consent screen
 *   GET /api/auth/google/callback → verify, upsert user, redirect to CLIENT_URL
 *                                   with tokens set as HttpOnly cookies
 */
const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("../models/User");
const { generateAccessToken, generateRefreshToken } = require("../utils/generateToken");

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value?.toLowerCase();
        if (!email) {
          return done(new Error("Google account has no verified email"), null);
        }

        // Try to find existing user by googleId or email
        let user = await User.findOne({
          $or: [{ googleId: profile.id }, { email }],
        });

        if (!user) {
          // Create a brand new user from Google profile
          const baseUsername =
            (profile.displayName || email.split("@")[0])
              .toLowerCase()
              .replace(/[^a-z0-9_]/g, "")
              .slice(0, 20) || `user${Date.now()}`;
          let username = baseUsername;
          // Ensure unique username
          let collision = await User.findOne({ username });
          let suffix = 0;
          while (collision) {
            suffix += 1;
            username = `${baseUsername}${suffix}`;
            // eslint-disable-next-line no-await-in-loop
            collision = await User.findOne({ username });
          }

          user = await User.create({
            fullName: profile.displayName || "New User",
            username,
            email,
            googleId: profile.id,
            avatar: {
              url: profile.photos?.[0]?.value || "",
              publicId: "",
            },
            isVerified: true,
          });
        } else if (!user.googleId) {
          // Link Google id to existing email-based account
          user.googleId = profile.id;
          if (!user.avatar?.url && profile.photos?.[0]?.value) {
            user.avatar = { url: profile.photos[0].value, publicId: "" };
          }
          await user.save();
        }

        // Issue tokens
        const accessToken = generateAccessToken(user._id);
        const refreshToken = generateRefreshToken(user._id);

        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave: false });

        return done(null, { user, accessToken, refreshToken });
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

// We use stateless JWT sessions, so we don't need serialize/deserialize
passport.serializeUser((obj, done) => done(null, obj));
passport.deserializeUser((obj, done) => done(null, obj));

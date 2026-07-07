/**
 * Instance - Mini Instagram Clone
 * Server entry point
 *
 * Bootstraps Express, connects to MongoDB, wires HTTP routes,
 * and attaches Socket.io for real-time likes/comments/notifications.
 */

require("dotenv").config();

const http = require("http");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const mongoSanitize = require("express-mongo-sanitize");
const xss = require("xss-clean");
const passport = require("passport");

const connectDB = require("./config/db");
const { initSocketServer } = require("./socket/socketServer");
const { apiLimiter } = require("./middleware/rateLimiter");
const errorHandler = require("./middleware/error");

const authRoutes = require("./routes/authRoutes");
const postRoutes = require("./routes/postRoutes");
const commentRoutes = require("./routes/commentRoutes");
const userRoutes = require("./routes/userRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const app = express();
const server = http.createServer(app);

// ────────────────────────────────────────────────────────────
// Core middlewares
// ────────────────────────────────────────────────────────────
app.set("trust proxy", 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(xss());

// CORS — allow only the configured frontend origin, with credentials for cookies
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

// Passport (used only for Google OAuth flow)
app.use(passport.initialize());
require("./config/passport");

// Global rate-limit on all API routes
app.use("/api", apiLimiter);

// ────────────────────────────────────────────────────────────
// Routes
// ────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) =>
  res.json({ ok: true, service: "instance-api", time: new Date().toISOString() })
);

app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/users", userRoutes);
app.use("/api/notifications", notificationRoutes);

// 404 fallback
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Centralized error handler (must be last)
app.use(errorHandler);

// ────────────────────────────────────────────────────────────
// Boot
// ────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await connectDB();
    initSocketServer(server);
    server.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`✅  Instance API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("❌  Failed to start server:", err.message);
    process.exit(1);
  }
})();

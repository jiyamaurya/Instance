/**
 * Socket.io server — attached to the same HTTP server as Express.
 *
 *  - Authenticates the socket handshake using the access token
 *    (from `auth.token` or `Authorization` header).
 *  - Tracks a `userId → socketId` map so we can address a single user
 *    (used for live notifications).
 *  - Exposes `getIO()` and `onlineUsers` for use in controllers.
 */
const { Server } = require("socket.io");
const { verifyAccess } = require("../utils/generateToken");
const User = require("../models/User");

let io;
const onlineUsers = new Map(); // userId -> socketId

const initSocketServer = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:3000",
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const header = socket.handshake.auth?.token || socket.handshake.headers?.authorization;
      const token =
        (header && header.startsWith("Bearer ") ? header.slice(7) : header) ||
        socket.handshake.headers?.cookie
          ?.split(";")
          ?.map((c) => c.trim())
          ?.find((c) => c.startsWith("accessToken="))
          ?.split("=")[1];

      if (!token) return next(new Error("No access token"));

      const decoded = verifyAccess(token);
      const user = await User.findById(decoded.id).select("_id username fullName avatar");
      if (!user) return next(new Error("User not found"));

      socket.user = user;
      next();
    } catch (err) {
      next(new Error("Auth failed"));
    }
  });

  io.on("connection", (socket) => {
    onlineUsers.set(socket.user._id.toString(), socket.id);

    // Join a room named after the userId (alternative addressing)
    socket.join(`user:${socket.user._id}`);

    socket.on("disconnect", () => {
      onlineUsers.delete(socket.user._id.toString());
    });
  });

  console.log("✅  Socket.io ready");
  return io;
};

const getIO = () => {
  if (!io) throw new Error("Socket.io not initialized");
  return io;
};

module.exports = { initSocketServer, getIO, onlineUsers };

/**
 * Auth middleware — verifies the access token from:
 *  1) `Authorization: Bearer <token>` header, OR
 *  2) HttpOnly cookie named `accessToken`.
 *
 * On success, attaches `req.user`.
 */
const { verifyAccess } = require("../utils/generateToken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const bearer = header.startsWith("Bearer ") ? header.slice(7) : null;
    const token = bearer || req.cookies?.accessToken;

    if (!token) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const decoded = verifyAccess(token);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: "User no longer exists" });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

module.exports = { protect };

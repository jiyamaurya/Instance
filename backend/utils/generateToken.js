/**
 * JWT generation helpers.
 * Tokens are stored in HttpOnly cookies on the client.
 */
const jwt = require("jsonwebtoken");

const ACCESS_TTL = process.env.JWT_ACCESS_EXPIRES || "15m";
const REFRESH_TTL = process.env.JWT_REFRESH_EXPIRES || "7d";

const generateAccessToken = (userId) =>
  jwt.sign({ id: userId, type: "access" }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: ACCESS_TTL,
  });

const generateRefreshToken = (userId) =>
  jwt.sign({ id: userId, type: "refresh" }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: REFRESH_TTL,
  });

const verifyAccess = (token) => jwt.verify(token, process.env.JWT_ACCESS_SECRET);
const verifyRefresh = (token) => jwt.verify(token, process.env.JWT_REFRESH_SECRET);

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccess,
  verifyRefresh,
};

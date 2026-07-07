/**
 * Rate limiters.
 *  - authLimiter: tightens down on signup / login to defeat brute-force.
 *  - apiLimiter:  a global, more permissive ceiling for every /api route.
 */
const rateLimit = require("express-rate-limit");

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many auth attempts, please try again later." },
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 min
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests, slow down." },
});

module.exports = { authLimiter, apiLimiter };

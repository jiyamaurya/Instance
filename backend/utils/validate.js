/**
 * Email / password validators.
 */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-z0-9_.]{3,20}$/;

const isEmail = (s) => typeof s === "string" && EMAIL_RE.test(s);
const isUsername = (s) => typeof s === "string" && USERNAME_RE.test(s);
const isStrongEnoughPassword = (s) =>
  typeof s === "string" && s.length >= 6 && s.length <= 128;

module.exports = { isEmail, isUsername, isStrongEnoughPassword };

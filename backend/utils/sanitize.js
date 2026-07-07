/**
 * Lightweight input sanitization helpers.
 * `express-mongo-sanitize` and `xss-clean` are already applied globally
 * — these helpers provide a second pass on user-typed strings.
 */
const sanitizeString = (val, max = 1000) => {
  if (typeof val !== "string") return "";
  return val.replace(/[<>]/g, "").trim().slice(0, max);
};

const sanitizeObject = (obj = {}, keys = []) => {
  const out = {};
  keys.forEach((k) => {
    if (obj[k] !== undefined) out[k] = sanitizeString(String(obj[k]), 2000);
  });
  return out;
};

module.exports = { sanitizeString, sanitizeObject };

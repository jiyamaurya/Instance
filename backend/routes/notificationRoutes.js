/**
 * Notification routes.
 */
const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const { list, markRead } = require("../controllers/notificationController");

router.get("/", protect, list);
router.post("/read", protect, markRead);

module.exports = router;

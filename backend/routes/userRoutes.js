/**
 * User routes.
 */
const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");
const {
  getProfile,
  updateProfile,
  toggleFollow,
  searchUsers,
  suggestedUsers,
} = require("../controllers/userController");

const handleUpload = (req, res, next) => {
  upload.single("avatar")(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message || "Upload failed" });
    next();
  });
};

router.get("/search", protect, searchUsers);
router.get("/suggested", protect, suggestedUsers);
router.get("/:username", protect, getProfile);
router.put("/me", protect, handleUpload, updateProfile);
router.post("/:id/follow", protect, toggleFollow);

module.exports = router;

/**
 * Post routes.
 */
const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");
const {
  createPost,
  getFeed,
  getPostById,
  toggleLike,
  toggleSave,
  deletePost,
  getSavedPosts,
} = require("../controllers/postController");

// Multer error → friendly JSON
const handleUpload = (req, res, next) => {
  upload.single("image")(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message || "Upload failed" });
    }
    next();
  });
};

router.get("/saved", protect, getSavedPosts);
router.get("/", getFeed);
router.post("/", protect, handleUpload, createPost);
router.get("/:id", getPostById);
router.post("/:id/like", protect, toggleLike);
router.post("/:id/save", protect, toggleSave);
router.delete("/:id", protect, deletePost);

module.exports = router;

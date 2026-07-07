/**
 * Comment routes.
 *   GET  /api/comments/post/:postId     — list comments for a post
 *   POST /api/comments/post/:postId     — add a comment
 *   DELETE /api/comments/:id            — delete a comment (owner only)
 */
const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const {
  addComment,
  getComments,
  deleteComment,
} = require("../controllers/commentController");

router.get("/post/:postId", getComments);
router.post("/post/:postId", protect, addComment);
router.delete("/:id", protect, deleteComment);

module.exports = router;

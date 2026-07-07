/**
 * Multer + Cloudinary storage.
 *  - Only image MIME types allowed.
 *  - 10 MB hard size cap.
 */
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "instance",
    allowed_formats: ["jpg", "jpeg", "png", "webp", "gif", "heic"],
    transformation: [{ width: 1600, height: 1600, crop: "limit", quality: "auto" }],
  },
});

const fileFilter = (req, file, cb) => {
  if (!file.mimetype.startsWith("image/")) {
    return cb(new Error("Only image uploads are allowed"), false);
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});

module.exports = upload;

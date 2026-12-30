const multer = require("multer");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 3 * 1024 * 1024, // 3MB
    file: 1,
  },
}).single("resume");

module.exports = function uploadResume(req, res, next) {
  upload(req, res, (err) => {
    if (err?.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        message: "Resume must be 3MB or smaller",
      });
    }

    if (err || !req.file) {
      return res.status(400).json({
        message: "Upload one resume file.",
      });
    }

    if (!/\.(pdf|doc|docx)$/i.test(req.file.originalname)) {
      return res.status(415).json({
        message: "Only PDF, DOC and DOCX are supported.",
      });
    }

    next();
  });
};

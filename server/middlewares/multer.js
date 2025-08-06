import multer from "multer";
import path from "path";
import { ErrorHandler } from "../helpers/error.js";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
});

const processImage = (req, res, next) => {
  const file = req.file;

  if (!file) {
    return next(new ErrorHandler(400, "Image file is required."));
  }

  try {
    const imageBuffer = file.buffer;
    const originalName = path.parse(file.originalname).name;

    req.imageData = {
      buffer: imageBuffer,
      filename: originalName,
      mimetype: file.mimetype,
    };

    next();
  } catch (err) {
    next(new ErrorHandler(500, "Error processing image."));
  }
};

const imageUploadMiddleware = [upload.single("image"), processImage];

export default imageUploadMiddleware;

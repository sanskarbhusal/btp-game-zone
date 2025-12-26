import { Router } from "express";
import {
  createAccount,
  login,
  getUserDetails,
} from "../controllers/auth.controller.js";
import imageUploadMiddleware from "../middlewares/multer.js";
import verifyToken from "../middlewares/verifyToken.js"
const router = Router();

router.post("/signup", imageUploadMiddleware, createAccount);
router.post("/login", login);
router.get("/user/:id", verifyToken, getUserDetails);

export default router;

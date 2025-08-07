import { Router } from "express";
import {
  updateUser,
  deleteUser,
  fetchUser,
} from "../controllers/user.controller.js";

import imageUploadMiddleware from "../middlewares/multer.js";
import verifyToken from "../middlewares/verifyToken.js";

const router = Router();

router.use(verifyToken);
/**
 * Routes takes in deleteUser which is done after verifToken this middlewareProvides UserId
 */
router.route("/delete").delete(deleteUser);
router.route("/update").put(imageUploadMiddleware, updateUser);
router.route("/getuser").get(fetchUser);
export default router;

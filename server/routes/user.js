import { Router } from "express";
import {
  updateUser,
  deleteUser,
  updateUserInitial,
  fetchUser,
  updatePassword,
  getPasswordStatus,
  setPassword,
  getProfileController,
} from "../controllers/user.controller.js";
import express from "express";
import imageUploadMiddleware from "../middlewares/multer.js";
import verifyToken from "../middlewares/verifyToken.js";

const router = Router();
/**This route doesnot requires validation at first */
/**Initial signup request is on post not put */
router.route("/:id").post(updateUserInitial);
router.use(verifyToken);
/**
 * Routes takes in deleteUser which is done after verifToken this middlewareProvides UserId
 */
router.route("/updatepwd").put(verifyToken,updatePassword);
router.route("/pwdstatus").get(verifyToken,getPasswordStatus);
router.route("/setpwd").put(verifyToken,setPassword);

router.route("/delete").delete(verifyToken,deleteUser);
router.route("/update").put(verifyToken,imageUploadMiddleware, updateUser);
router.route("/getuser").get(verifyToken,fetchUser);
router.route("/getstats").get(verifyToken,getProfileController);
export default router;

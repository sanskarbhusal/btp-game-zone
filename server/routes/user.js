import { Router } from "express";
import { updateUser, deleteUser } from "../controllers/user.controller.js";

import verifyToken from "../middlewares/verifyToken.js";

const router = Router();

router.use(verifyToken);
/**
 * Routes takes in deleteUser which is done after verifToken this middlewareProvides UserId
 */
router.route("/delete").delete(deleteUser);
router.route("/:id").put(updateUser);

export default router;

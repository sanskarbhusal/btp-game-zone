import { Router } from "express";
import {
  updateUser,
} from "../controllers/user.controller.js";

import verifyToken from "../middlewares/verifyToken.js";

const router = Router();

router.use(verifyToken);

router.route("/:id")
  .put(updateUser)

export default router;

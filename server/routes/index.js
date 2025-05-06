import { Router } from "express";
import auth from "./auth.js";
import user from "./user.js";
import game from "./game.js";

const router = Router();

router.use("/auth", auth);
router.use("/user", user);
router.use("/game", game);

export default router;

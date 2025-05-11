import { Router } from "express";
import auth from "./auth.js";
import user from "./user.js";
import game from "./game.js";
import gameScore from "./gameScore.js";

const router = Router();

router.use("/auth", auth);
router.use("/user", user);
router.use("/game", game);
router.use("/game-score", gameScore);

export default router;

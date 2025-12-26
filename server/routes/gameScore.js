import { Router } from "express";
import {
  saveGameScore,
  getHighestScore,
} from "../controllers/gameScore.controller.js";
import verifyToken from "../middlewares/verifyToken.js";

const router = Router();

router.use(verifyToken);

// Save new score
router.post("/",verifyToken, saveGameScore);

// Get highest score for a specific game
router.get("/highest/:game_id", verifyToken,getHighestScore);

export default router;

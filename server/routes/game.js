import { Router } from "express";
import {
  getAllGames,
  getGameById,
  getSuggestedGames,
} from "../controllers/game.controller.js";

const router = Router();

router.get("/", getAllGames);
router.get("/:id", getGameById);
router.get("/suggested/:id", getSuggestedGames);

export default router;

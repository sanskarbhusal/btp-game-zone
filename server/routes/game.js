import { Router } from "express";
import {
  getAllGames,
  getGameById,
  getSuggestedGames,
  syncAllGames,
} from "../controllers/game.controller.js";

const router = Router();

router.get("/", getAllGames);
router.get("/:id", getGameById);
router.get("/suggested/:id", getSuggestedGames);

router.get("/sync/games", syncAllGames);

export default router;

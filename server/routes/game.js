import { Router } from "express";
import {
  getAllGames,
  getGameById,
  getSuggestedGames,
  syncAllGames,
  setFavoriteGame,
} from "../controllers/game.controller.js";
import { verifyToken } from "../middlewares/verifyToken.js";

const router = Router();

router.get("/", getAllGames);
router.get("/:id", getGameById);
router.get("/suggested/:id", getSuggestedGames);
router.get("/favorite/:id", verifyToken, setFavoriteGame);
router.get("/sync/games", syncAllGames);

export default router;

import { Router } from "express";
import {
  getAllGames,
  getGameById,
  getSuggestedGames,
  syncAllGames,
  setFavoriteGame,
  getFavoriteGames,
  getFavoriteStatus,
  getRecentlyPlayedGames,
  setLastPlayedGame
} from "../controllers/game.controller.js";
import verifyToken from "../middlewares/verifyToken.js";

const router = Router();

router.get("/", getAllGames);
router.get("/:id", getGameById);
router.get("/suggested/:id", getSuggestedGames);
router.get("/favorite/status", verifyToken, getFavoriteStatus);
router.post("/favorite/:id", verifyToken, setFavoriteGame);
router.get("/favorite/:id", verifyToken, getFavoriteGames);
router.post("/last-played/:id", verifyToken, setLastPlayedGame);
router.get("/recently-played", verifyToken, getRecentlyPlayedGames);

router.get("/sync/games", syncAllGames);

export default router;

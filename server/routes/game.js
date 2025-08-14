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
  setLastPlayedGame,
  setStreak,
  getGamesByIds,
} from "../controllers/game.controller.js";
import verifyToken from "../middlewares/verifyToken.js";

const router = Router();

router.get("/", getAllGames);
router.post("/batch", verifyToken, getGamesByIds);
router.get("/recently-played", verifyToken, getRecentlyPlayedGames);
router.get("/:id", getGameById);
router.get("/suggested/:id", getSuggestedGames);
router.get("/favorite/status", verifyToken, getFavoriteStatus);
router.post("/favorite/:id", verifyToken, setFavoriteGame);
router.get("/favorite/:id", getFavoriteGames);
router.post("/last-played/:id", verifyToken, setLastPlayedGame);

router.get("/sync/games", syncAllGames);
router.put("/setstreak", verifyToken, setStreak);

export default router;

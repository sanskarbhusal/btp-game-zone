import { Router } from "express";
import {
  getAllGames,
  getGameById,
  getGamePlayCount,
  getSuggestedGames,
  syncAllGames,
  setFavoriteGame,
  getFavoriteGames,
  getFavoriteStatus,
  getRecentlyPlayedGames,
  setLastPlayedGame,
  setStreak,
  getGamesByIds,
  setGameCount,
} from "../controllers/game.controller.js";
import verifyToken from "../middlewares/verifyToken.js";

const router = Router();

router.get("/", getAllGames);
router.put("/setcount/:id", verifyToken,setGameCount);
router.post("/batch", verifyToken, getGamesByIds);
router.get("/recently-played", verifyToken, getRecentlyPlayedGames);
router.get("/:id",verifyToken, getGameById);
router.get("/playcount/:id",verifyToken, getGamePlayCount);
router.get("/suggested/:id",verifyToken, getSuggestedGames);
router.get("/favorite/status", verifyToken, getFavoriteStatus);
router.post("/favorite/:id", verifyToken, setFavoriteGame);
router.get("/favorite/:id",verifyToken, getFavoriteGames);
router.post("/last-played/:id", verifyToken, setLastPlayedGame);

router.get("/sync/games",verifyToken, syncAllGames);
router.put("/setstreak", verifyToken, setStreak);

export default router;

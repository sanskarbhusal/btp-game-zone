import gameService from "../services/game.service.js";
import { ErrorHandler } from "../helpers/error.js";
import { Worker } from "worker_threads";
import pool from "../config/db.js";

const getAllGames = async (req, res) => {
  const { category, sort } = req.query;
  try {
    const results = await gameService.getAllGames({ category, sort });
    return res.status(200).json(results);
  } catch (error) {
    throw new ErrorHandler(error.statusCode, error.message);
  }
};

const setFavoriteGame = async (req, res) => {
  const { id: gameId } = req.params;
  const userId = req.userId;
  try {
    const gameCheck = await pool.query("SELECT 1 FROM games WHERE id = $1", [
      gameId,
    ]);

    if (gameCheck.rowCount === 0) {
      return res.status(404).json({ message: "Game not found" });
    }
    const favCheck = await pool.query(
      "SELECT is_fav FROM favorites WHERE game_id = $1 AND user_id = $2",
      [gameId, userId]
    );

    if (favCheck.rowCount === 0) {
      await pool.query(
        `INSERT INTO favorites (game_id, user_id, is_fav)
         VALUES ($1, $2, TRUE)`,
        [gameId, userId]
      );

      return res.status(201).json({ message: "Game added to favorites" });
    } else {
      const currentFav = favCheck.rows[0].is_fav;
      const newFav = !currentFav;

      await pool.query(
        `UPDATE favorites
         SET is_fav = $1, updated_at = CURRENT_TIMESTAMP
         WHERE game_id = $2 AND user_id = $3`,
        [newFav, gameId, userId]
      );

      return res.status(200).json({
        message: newFav
          ? "Game marked as favorite"
          : "Game removed from favorites",
      });
    }
  } catch (error) {
    console.error("Error in setFavoriteGame:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
const getGameById = async (req, res) => {
  const { id } = req.params;
  try {
    const results = await gameService.getGameById(id);
    return res.status(200).json(results);
  } catch (error) {
    throw new ErrorHandler(error.statusCode, error.message);
  }
};

const getSuggestedGames = async (req, res) => {
  const { id } = req.params;
  try {
    const results = await gameService.getSuggestedGames(id);
    return res.status(200).json(results);
  } catch (error) {
    throw new ErrorHandler(error.statusCode, error.message);
  }
};

const syncAllGames = async (req, res) => {
  const worker = new Worker("./utils/syncGamesWorker.js");
  worker.postMessage({ num: 42 });

  worker.on("message", () => {
    res.json({ detail: "Game updated successfully." });
  });

  worker.on("error", err => {
    res.status(500).send("Worker error: " + err.message);
  });
};

export {
  getAllGames,
  getGameById,
  getSuggestedGames,
  syncAllGames,
  setFavoriteGame,
};

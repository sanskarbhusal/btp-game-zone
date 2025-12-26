import gameService from "../services/game.service.js";
import { ErrorHandler } from "../helpers/error.js";
import { Worker } from "worker_threads";
import pool from "../config/db.js";
import { saveStreak , incrementPlayCount , setOnFavorite} from "../queries/game.db.js";

const getAllGames = async (req, res) => {
  const { category, sort } = req.query;
  try {
    const results = await gameService.getAllGames({ category, sort });
    return res.status(200).json(results);
  } catch (error) {
    throw new ErrorHandler(error.statusCode, error.message);
  }
};

export const getGamesByIds = async (req, res, next) => {
  try {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: "Game IDs are required" });
    }

    const games = await gameService.getMultipleGames(ids);
    return res.status(200).json(games);
  } catch (error) {
    next(error);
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

const getFavoriteGames = async (req, res) => {
  const { id: userId } = req.params;

  try {
    const favoriteGames = await pool.query(
      `SELECT 
         games.id,
         games.title,
         games.image_url,
         developers.developer_name
       FROM favorites
       JOIN games ON favorites.game_id = games.id
       JOIN developers ON games.developer_id = developers.id
       WHERE favorites.user_id = $1 AND favorites.is_fav = true`,
      [userId]
    );

    res.status(200).json(favoriteGames.rows);
  } catch (error) {
    console.error("Error fetching favorite games:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getFavoriteStatus = async (req, res) => {
  const { user_id, game_id } = req.query;

  if (!user_id || !game_id) {
    return res.status(400).json({ error: "user_id and game_id are required" });
  }

  try {
    const result = await pool.query(
      `SELECT is_fav 
       FROM favorites 
       WHERE user_id = $1 AND game_id = $2`,
      [user_id, game_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Favorite record not found" });
    }

    res.status(200).json({ is_fav: result.rows[0].is_fav });
  } catch (error) {
    console.error("Error fetching favorite status:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const setLastPlayedGame = async (req, res) => {
  const { id: gameId } = req.params;
  const userId = req.userId;

  try {
    const gameCheck = await pool.query("SELECT 1 FROM games WHERE id = $1", [
      gameId,
    ]);
    if (gameCheck.rowCount === 0) {
      return res.status(404).json({ message: "Game not found" });
    }

    // Check if game entry exists in favorites table
    const favCheck = await pool.query(
      "SELECT 1 FROM favorites WHERE game_id = $1 AND user_id = $2",
      [gameId, userId]
    );

    if (favCheck.rowCount === 0) {
      await pool.query(
        `INSERT INTO favorites (game_id, user_id, last_played)
         VALUES ($1, $2, CURRENT_TIMESTAMP)`,
        [gameId, userId]
      );
    } else {
      await pool.query(
        `UPDATE favorites
         SET last_played = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
         WHERE game_id = $1 AND user_id = $2`,
        [gameId, userId]
      );
    }

    res.status(200).json({ message: "Last played time updated." });
  } catch (error) {
    console.error("Error checking game existence:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const getRecentlyPlayedGames = async (req, res) => {
  const userId = req.userId;
  //const { id: userId } = req.params;

  try {
    const recentGames = await pool.query(
      `SELECT 
         games.id,
         games.title,
         games.image_url,
         developers.developer_name,
         favorites.last_played
       FROM favorites
       JOIN games ON favorites.game_id = games.id
       JOIN developers ON games.developer_id = developers.id
       WHERE favorites.user_id = $1 AND favorites.last_played IS NOT NULL
       ORDER BY favorites.last_played DESC
       LIMIT 10`,
      [userId]
    );

    res.status(200).json(recentGames.rows);
  } catch (error) {
    console.log("Error fetching recently played games:", error);
    res.status(500).json({ error: "Internal Server Error" });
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

const getGamePlayCount = async (req, res) => {
  const { id } = req.params;
  const userId = req.userId;
  try {
    const results = await gameService.getPlayCountById(id, userId);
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

  worker.on("error", (err) => {
    res.status(500).send("Worker error: " + err.message);
  });
};

const setStreak = async (req, res) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    await saveStreak(userId);

    res
      .status(200)
      .json({ success: true, message: "Streak updated successfully" });
  } catch (error) {
    console.error("Error updating streak:", error);
    res.status(500).json({ error: "Failed to update streak" });
  }
};

const setGameCount = async(req, res) => {
  try{
    const id = parseInt(req.params.id, 10); 
    const userId = req.userId;
    await setOnFavorite(userId, id);
    const setPlayCount = await incrementPlayCount(id, userId);
    if(setPlayCount){
      res.status(200).json({
        success: true,
        message: "Count updated successfully."
      })
    }
  }catch{
    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
}

export {
  getAllGames,
  getGameById,
  getSuggestedGames,
  syncAllGames,
  setFavoriteGame,
  getFavoriteGames,
  getFavoriteStatus,
  setLastPlayedGame,
  getRecentlyPlayedGames,
  setStreak,
  setGameCount,
  getGamePlayCount
};

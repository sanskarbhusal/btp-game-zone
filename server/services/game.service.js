import {
  getAllGamesDb,
  getGameByIdDb,
  getGamesByIdsDb,
} from "../queries/game.db.js";
import pool from "../config/db.js";

// const result = await pool.query(query, values);
import { ErrorHandler } from "../helpers/error.js";

class GameService {
  async getAllGames({ category, sort }) {
    try {
      const games = await getAllGamesDb({ category, sort });
      if (!games) {
        throw new ErrorHandler(404, "No games found");
      }
      return games;
    } catch (error) {
      throw new ErrorHandler(error.statusCode, error.message);
    }
  }

  async getMultipleGames(ids) {
    try {
      if (!ids || !Array.isArray(ids) || ids.length === 0) {
        throw new ErrorHandler(400, "Game IDs are required");
      }

      const games = await getGamesByIdsDb(ids);

      if (!games || games.length === 0) {
        throw new ErrorHandler(404, "No games found for the given IDs");
      }

      return games;
    } catch (error) {
      throw new ErrorHandler(error.statusCode || 500, error.message);
    }
  }

  async getGameById(id) {
    try {
      const game = await getGameByIdDb(id);
      if (!game) {
        throw new ErrorHandler(404, "GGame not found");
      }
      return game;
    } catch (error) {
      throw new ErrorHandler(error.statusCode, error.message);
    }
  }

  async getPlayCountById(id, userId) {
    const query = `
      SELECT play_count AS play_count
    FROM game_user_plays
    WHERE game_id = $1 AND user_id = $2
    LIMIT 1;`;

    try {
      const result = await pool.query(query, [id, userId]);
      return result.rows; // returns the updated play_count
    } catch (err) {
      console.error('Error incrementing play_count:', err);
      throw err;
    }


  }

  async getSuggestedGames(id) {
    const recommendApi = "http://127.0.0.1:8000/recommend?game_id=" + id;
    const recommendedGamesId = await fetch(recommendApi, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }).catch((error) => {
      throw new ErrorHandler(500, "Error fetching recommended games");
    });

    const recommendedGamesData = await recommendedGamesId.json();
    const recommendedGames = recommendedGamesData.recommendations;

    if (!recommendedGames) {
      throw new ErrorHandler(404, "No recommended games found");
    }

    const recommendedGamesDetails = (
      await Promise.all(
        recommendedGames.map(async (gameId) => {
          const game = await getGameByIdDb(gameId);
          return game || null; // return null if not found
        })
      )
    ).filter(Boolean); // removes nulls

    return recommendedGamesDetails;
  }
}

export default new GameService();

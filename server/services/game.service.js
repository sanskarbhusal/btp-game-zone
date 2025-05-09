import { getAllGamesDb, getGameByIdDb } from "../queries/game.db.js";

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

  async getSuggestedGames(id) {
    const recommendApi = "http://recommender:8000/recommend?game_id=" + id;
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
        }),
      )
    ).filter(Boolean); // removes nulls

    return recommendedGamesDetails;
  }
}

export default new GameService();

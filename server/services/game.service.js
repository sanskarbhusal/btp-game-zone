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
}

export default new GameService();

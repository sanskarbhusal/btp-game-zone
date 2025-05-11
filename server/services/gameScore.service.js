import { saveGameScoreDb, getHighestScoreDb } from "../queries/gameScore.db.js";
import { ErrorHandler } from "../helpers/error.js";

class GameScoreService {
  async saveScore({ user_id, game_id, score }) {
    if (!user_id || !game_id || typeof score !== "number") {
      throw new ErrorHandler(400, "Missing or invalid fields");
    }
    return await saveGameScoreDb({ user_id, game_id, score });
  }

  async getHighestScore({ user_id, game_id }) {
    if (!user_id || !game_id) {
      throw new ErrorHandler(400, "Missing parameters");
    }
    const highest = await getHighestScoreDb({ user_id, game_id });
    return { user_id, game_id, highest_score: Number(highest) || 0 };
  }
}

export default new GameScoreService();

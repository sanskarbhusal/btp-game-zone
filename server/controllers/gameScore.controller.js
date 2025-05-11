import gameScoreService from "../services/gameScore.service.js";
import { ErrorHandler } from "../helpers/error.js";

export const saveGameScore = async (req, res) => {
  try {
    const user_id = req.user.id; // from token middleware
    const { game_id, score } = req.body;
    const result = await gameScoreService.saveScore({
      user_id,
      game_id,
      score,
    });
    return res.status(201).json(result);
  } catch (err) {
    throw new ErrorHandler(err.statusCode || 500, err.message);
  }
};

export const getHighestScore = async (req, res) => {
  try {
    const user_id = req.user.id; // from token middleware
    const { game_id } = req.params;
    const result = await gameScoreService.getHighestScore({ user_id, game_id });
    return res.status(200).json(result);
  } catch (err) {
    throw new ErrorHandler(err.statusCode || 500, err.message);
  }
};

import gameService from "../services/game.service.js";
import { ErrorHandler } from "../helpers/error.js";

const getAllGames = async (req, res) => {
  const { category, sort } = req.query;
  try {
    const results = await gameService.getAllGames({ category, sort });
    return res.status(200).json(results);
  } catch (error) {
    throw new ErrorHandler(error.statusCode, error.message);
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

export { getAllGames, getGameById, getSuggestedGames };

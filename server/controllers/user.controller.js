import userService from "../services/user.service.js";
import { ErrorHandler } from "../helpers/error.js";

const updateUser = async (req, res) => {
  const { username, date_of_birth, gender } = req.body;
  if (+req.params.id === req.user.id) {
    try {
      const results = await userService.updateUser({
        username,
        date_of_birth,
        gender,
        id: req.params.id,
      });
      return res.status(200).json(results);
    } catch (error) {
      throw new ErrorHandler(error.statusCode, error.message);
    }
  }
  throw new ErrorHandler(401, "Unauthorized");
};

export { updateUser };

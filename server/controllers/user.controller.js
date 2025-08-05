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

const deleteUser = async (req, res) => {
  try {
    const userId = req.userId;

    const userDeleted = await userService.deleteUser(userId);

    if (userDeleted) {
      return res.status(200).json({
        message: "User deleted successfully.",
      });
    } else {
      return res.status(404).json({
        message: "User not found.",
      });
    }
  } catch (error) {
    console.error("Error deleting user:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while deleting the user.",
    });
  }
};
export { updateUser, deleteUser };

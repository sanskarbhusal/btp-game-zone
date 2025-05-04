import {
  getUserByEmailDb,
  getUserByIdDb,
  updateUserDb,
  getUserByUsernameDb,
} from "../queries/user.db.js";

import { ErrorHandler } from "../helpers/error.js";

class UserService {
  updateUser = async (user) => {
    const { username, date_of_birth, gender, id } = user;
    const errors = {};
    try {
      const getUser = await getUserByIdDb(id);
      if (!getUser) {
        throw new ErrorHandler(400, "User not found");
      }

      const findUserByUsername = await getUserByUsernameDb(username);

      const usernameChanged =
        username && getUser.username.toLowerCase() !== username.toLowerCase();

      if (usernameChanged && typeof findUserByUsername === "object") {
        errors["username"] = "Username is already taken";
      }

      if (Object.keys(errors).length > 0) {
        throw new ErrorHandler(403, errors);
      }

      return await updateUserDb(user);
    } catch (error) {
      throw new ErrorHandler(error.statusCode, error.message);
    }
  };
}

export default new UserService();

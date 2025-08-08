import {
  getUserByEmailDb,
  getUserByIdDb,
  updateUserDb,
  deleteUserById,
  getUserByUsernameDb,
} from "../queries/user.db.js";

import { ErrorHandler } from "../helpers/error.js";

class UserService {
  updateFirst = async user => {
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

  getUser = async userId => {
    try {
      const result = await getUserByIdDb(userId);
      return result;
    } catch (error) {
      throw new Error("Database error while getting user");
    }
  };
  deleteUser = async userId => {
    try {
      const result = await deleteUserById(userId);
      if (result.affectedRows > 0) {
        return { success: true, message: "User deleted" };
      } else {
        return { success: false, message: "User not found" };
      }
    } catch (error) {
      console.error("Error deleting user:", error);
      throw new Error("Database error while deleting user");
    }
  };
  updateUser = async user => {
    const {
      username,
      date_of_birth,
      gender,
      id,
      profile_picture,
      profile_picture_type,
    } = user;
    const errors = {};

    try {
      const existingUser = await getUserByIdDb(id);
      if (!existingUser) {
        throw new ErrorHandler(400, "User not found");
      }

      const usernameChanged =
        username &&
        username.toLowerCase() !== existingUser.username.toLowerCase();

      if (usernameChanged) {
        const userWithSameUsername = await getUserByUsernameDb(username);
        if (userWithSameUsername && userWithSameUsername.id !== id) {
          errors["username"] = "Username is already taken";
        }
      }

      if (Object.keys(errors).length > 0) {
        throw new ErrorHandler(403, errors);
      }
      const updateData = {
        id,
        username,
        date_of_birth,
        gender,
        profile_picture,
        profile_picture_type,
      };

      const updatedUser = await updateUserDb(updateData);
      return updatedUser;
    } catch (error) {
      if (error instanceof ErrorHandler) {
        throw error;
      }
      console.error("Update user failed:", error);
      throw new ErrorHandler(500, "Internal server error during user update.");
    }
  };
}

export default new UserService();

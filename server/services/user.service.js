import {
  getUserByIdDb,
  updateUserDb,
  deleteUserById,
  getUserByUsernameDb,
  checkUserPasswordExists
} from "../queries/user.db.js";
import pool from "../config/db.js";

import bcrypt from "bcrypt";
import { ErrorHandler } from "../helpers/error.js";

class UserService {
  validate = async user => {
    const { userid, oldpwd } = user;

    if (!userid || !oldpwd) {
      throw new Error("User ID and password are required");
    }

    try {
      const result = await pool.query(
        "SELECT password_hash FROM users WHERE id = $1",
        [userid]
      );

      if (result.rows.length === 0) {
        return false;
      }

      const hashedPassword = result.rows[0].password_hash;
      return await bcrypt.compare(oldpwd, hashedPassword);
    } catch (err) {
      console.error("Password validation error:", err);
      throw new Error("Password validation failed");
    }
  };

  updatePassword = async (userId, newHashedPassword) => {
    try {
      const result = await pool.query(
        "UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2 RETURNING id",
        [newHashedPassword, userId]
      );

      if (result.rows.length === 0) {
        throw new Error("User not found");
      }

      return true;
    } catch (err) {
      console.error("Password update error:", err);
      throw new Error("Failed to update password");
    }
  };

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

  checkPasswordExists = async userId => {
    try {
      const result = await checkUserPasswordExists(userId);
      return result;
    } catch (error) { 
      throw new Error("Database error while checking password existence");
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

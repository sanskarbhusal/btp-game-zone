import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import moment from "moment";
import { logger } from "../utils/logger.js";
import { ErrorHandler } from "../helpers/error.js";
import {
  setTokenStatusDb,
  createResetTokenDb,
  deleteResetTokenDb,
  isValidTokenDb,
} from "../queries/auth.db.js";
import {
  getUserByEmailDb,
  getUserByUsernameDb,
  createUserDb,
} from "../queries/user.db.js";
import validateUser from "../helpers/validateUser.js";

let currentDate = moment().format();

class AuthService {
  async verifyRefreshToken(token) {
    try {
      const payload = jwt.verify(token, process.env.REFRESH_SECRET);
      return {
        id: payload.id,
      };
    } catch (error) {
      logger.error(error);
      throw new ErrorHandler(500, error.message);
    }
  }

  async verifyResetToken(token, email) {
    try {
      await deleteResetTokenDb(currentDate);
      const isTokenValid = await isValidTokenDb({
        token,
        email,
        currentDate,
      });

      return isTokenValid;
    } catch (error) {
      throw new ErrorHandler(error.statusCode || 500, error.message);
    }
  }
}

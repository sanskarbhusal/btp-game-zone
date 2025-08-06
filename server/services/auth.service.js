import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import moment from "moment";
import { logger } from "../utils/logger.js";
import { ErrorHandler } from "../helpers/error.js";
import { deleteResetTokenDb, isValidTokenDb } from "../queries/auth.db.js";
import {
  getUserByEmailDb,
  getUserByUsernameDb,
  createUserDb,
} from "../queries/user.db.js";
import validateUser from "../helpers/validateUser.js";

let currentDate = moment().format();

class AuthService {
  async signUp(user) {
    try {
      const {
        password,
        email,
        username,
        profile_picture,
        profile_picture_type,
      } = user;

      if (!email) throw new ErrorHandler(400, "Email is required.");
      if (!password) throw new ErrorHandler(400, "Password is required.");
      if (!username) throw new ErrorHandler(400, "Username is required.");

      if (!validateUser(email, password)) {
        throw new ErrorHandler(400, "Invalid email or password format.");
      }

      const userByEmail = await getUserByEmailDb(email);
      if (userByEmail) {
        throw new ErrorHandler(409, "Email is already in use.");
      }

      const userByUsername = await getUserByUsernameDb(username);
      if (userByUsername) {
        throw new ErrorHandler(409, "Username is already taken.");
      }

      const salt = await bcrypt.genSalt();
      const hashedPassword = await bcrypt.hash(password, salt);

      const newUser = await createUserDb({
        email,
        username,
        password_hash: hashedPassword,
        profile_picture,
        profile_picture_type,
      });

      const token = await this.signToken({ id: newUser.id });
      const refreshToken = await this.signRefreshToken({ id: newUser.id });

      return {
        token,
        refreshToken,
        user: {
          id: newUser.id,
          username: newUser.username,
          email: newUser.email,
        },
      };
    } catch (error) {
      throw new ErrorHandler(error.statusCode || 500, error.message);
    }
  }

  async login(email, password) {
    try {
      if (!email) throw new ErrorHandler(400, "Email is required.");
      if (!password) throw new ErrorHandler(400, "Password is required.");

      const user = await getUserByEmailDb(email);
      if (!user) {
        throw new ErrorHandler(401, "Invalid email.");
      }

      const match = await bcrypt.compare(password, user.password_hash);
      if (!match) {
        throw new ErrorHandler(401, "Invalid password.");
      }

      const token = await this.signToken({ id: user.id });
      const refreshToken = await this.signRefreshToken({ id: user.id });

      return {
        token,
        refreshToken,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
        },
      };
    } catch (error) {
      throw new ErrorHandler(error.statusCode || 500, error.message);
    }
  }

  async generateRefreshToken(data) {
    const payload = await this.verifyRefreshToken(data);

    const token = await this.signToken(payload);
    const refreshToken = await this.signRefreshToken(payload);

    return {
      token,
      refreshToken,
    };
  }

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

  async signToken(data) {
    try {
      return jwt.sign(data, process.env.SECRET, { expiresIn: "18h" });
    } catch (error) {
      logger.error(error);
      throw new ErrorHandler(500, "An error occurred");
    }
  }

  async signRefreshToken(data) {
    try {
      return jwt.sign(data, process.env.REFRESH_SECRET, { expiresIn: "1h" });
    } catch (error) {
      logger.error(error);
      throw new ErrorHandler(500, error.message);
    }
  }
}

export default new AuthService();

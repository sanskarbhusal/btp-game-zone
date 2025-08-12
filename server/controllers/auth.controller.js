import authService from "../services/auth.service.js";
import pool from "../config/db.js";

export const createAccount = async (req, res, next) => {
  try {
    const signupData = {
      ...req.body,
      profile_picture: req.imageData?.buffer || null,
      profile_picture_type: req.imageData?.mimetype || null,
    };

    const { token, refreshToken, user } = await authService.signUp(signupData);

    res.header("auth-token", token);
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      sameSite: process.env.NODE_ENV === "development" ? true : "none",
      secure: process.env.NODE_ENV === "development" ? false : true,
    });

    res.status(201).json({
      token,
      user,
    });
  } catch (err) {
    next(err);
  }
};
export const getUserDetails = async (req, res, next) => {
  try {
    const userId = req.params.id;
    if (!userId) {
      throw new ErrorHandler(400, "User ID is required");
    }

    const { rows } = await pool.query(
      `SELECT id, email, username, gender, created_at, updated_at, profile_picture, profile_picture_type
       FROM users
       WHERE id = $1`,
      [userId]
    );

    if (rows.length === 0) {
      throw new ErrorHandler(404, "User not found");
    }

    const user = rows[0];

    if (user.profile_picture) {
      user.profile_picture = user.profile_picture.toString("base64");
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const { token, refreshToken, user } = await authService.login(
    email,
    password
  );

  res.header("auth-token", token);
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === "development" ? true : "none",
    secure: process.env.NODE_ENV === "development" ? false : true,
  });
  res.status(200).json({
    token,
    user,
  });
};

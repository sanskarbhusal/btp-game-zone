import authService from "../services/auth.service.js";

export const createAccount = async (req, res) => {
  const { token, refreshToken, user } = await authService.signUp(req.body);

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
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const { token, refreshToken, user } = await authService.login(
    email,
    password,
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

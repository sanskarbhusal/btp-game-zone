import AuthService from "./auth.service.js";
import pool from "../config/db.js";
import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

const authService = AuthService;
/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<void>}
 */
export const googleAuthCallback = async (req, res, next) => {
  if (res.headersSent) {
    return;
  }

  try {
    const { code, error: authError } = req.query;
    if (authError) {
      if (res.headersSent) return;
      return res.redirect("/login?error=auth_failed");
    }

    if (!code) {
      if (res.headersSent) return;
      return res.redirect("/login?error=missing_code");
    }

    if (
      !process.env.REDIRECT_URI ||
      !process.env.CLIENT_ID ||
      !process.env.CLIENT_SECRET
    ) {
      console.log("Environment variables are not declared");
      if (res.headersSent) return;
      return res.redirect("/login?error=server_error");
    }

    const tokenResponse = await axios.post(
      "https://oauth2.googleapis.com/token",
      new URLSearchParams({
        code,
        client_id: process.env.CLIENT_ID,
        client_secret: process.env.CLIENT_SECRET,
        redirect_uri: process.env.REDIRECT_URI,
        grant_type: "authorization_code",
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    if (res.headersSent) {
      console.log("Headers sent during token exchange");
      return;
    }

    const userInfoResponse = await axios.get(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenResponse.data.access_token}` },
        params: { fields: "id,name,email,picture" },
      }
    );

    const userInfo = userInfoResponse.data;
    const emailRegex = /^[a-zA-Z0-9._%+-]+@bajratechnologies\.com$/i;
    if (!userInfo.email || !emailRegex.test(userInfo.email)) {
      return res.redirect("/login?error=invalid_email");
    }

    let existingUser = await pool.query(
      "SELECT id, username, email, profile_picture FROM users WHERE email = $1 OR google_id = $2",
      [userInfo.email, userInfo.id]
    );

    let user;

    if (existingUser.rows.length > 0) {
      user = existingUser.rows[0];
      const { rows } = await pool.query(
        `UPDATE users SET 
           google_id = $1, 
           profile_picture = $2, 
           updated_at = NOW()
         WHERE id = $3
         RETURNING id, username, email`,
        [userInfo.id, userInfo.picture, user.id]
      );
      user = rows[0];
    } else {
      const cleanName = userInfo.name.replace(/\s+/g, "").toLowerCase();
      let username = cleanName;
      let counter = 1;

      while (true) {
        const exists = await pool.query(
          "SELECT 1 FROM users WHERE username = $1",
          [username]
        );
        if (exists.rows.length === 0) break;
        username = `${cleanName}${counter}`;
        counter++;
        if (counter > 100) {
          username = `${cleanName}${Math.random().toString(36).substring(2, 8)}`;
          break;
        }
      }

      const { rows } = await pool.query(
        `INSERT INTO users (username, email, google_id, profile_picture, password_hash)
         VALUES ($1, $2, $3, $4, NULL)
         RETURNING id, username, email`,
        [username, userInfo.email, userInfo.id, userInfo.picture]
      );

      user = rows[0];
    }
    const token = await authService.signToken({ id: user.id });
    const refreshToken = await authService.signRefreshToken({ id: user.id });

    res.header("auth-token", token);
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      sameSite: process.env.NODE_ENV === "development" ? true : "none",
      secure: process.env.NODE_ENV === "development" ? false : true,
    });
    const escapeHtml = str => {
      return str.replace(/[&<>"']/g, match => {
        const escape = {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        };
        return escape[match];
      });
    };

    // Get frontend URL from environment or use default
    const frontendUrl =
      process.env.FRONTEND_URL || "http://127.0.0.1:5500/client/index.html";

    // Option 1: Pass data via URL parameters (recommended for cross-origin)
    const userData = {
      token: encodeURIComponent(token),
      username: encodeURIComponent(user.username),
      email: encodeURIComponent(user.email),
      userId: encodeURIComponent(user.id),
    };

    const redirectUrl = `${frontendUrl}?auth=success&token=${userData.token}&username=${userData.username}&email=${userData.email}&userId=${userData.userId}`;

    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Login Success</title>
      </head>
      <body>
        <div style="text-align: center; padding: 50px; font-family: Arial, sans-serif;">
          <h2>Login Successful!</h2>
          <p>Redirecting to your dashboard...</p>
        </div>
        <script>
          // Try to store in localStorage (may not work due to cross-origin)
          try {
            localStorage.setItem("auth-token", "${escapeHtml(token)}");
            localStorage.setItem("username", "${escapeHtml(user.username)}");
            localStorage.setItem("email", "${escapeHtml(user.email)}");
            localStorage.setItem("user-id", "${user.id}");
            console.log("Data stored in localStorage successfully");
          } catch (error) {
            console.log("localStorage not available, data will be passed via URL");
          }

          // Redirect with data in URL as backup
          setTimeout(() => {
            window.location.href = '${redirectUrl}';
          }, 1000);
        </script>
      </body>
      </html>
    `);
  } catch (error) {
    console.error("Google auth callback error:", error);

    if (res.headersSent) {
      return next(error);
    }

    if (error.response?.data?.error === "invalid_grant") {
      return res.redirect("/login?error=expired_code");
    }

    return res.redirect("/login?error=server_error");
  }
};

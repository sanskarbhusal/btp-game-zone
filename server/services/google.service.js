import AuthService from "./auth.service.js";
import pool from "../config/db.js";
import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

const authService = AuthService;

async function convertImageUrlToBinary(imageUrl) {
  try {
    const response = await axios.get(imageUrl, {
      responseType: "arraybuffer",
      timeout: 10000,
    });

    const imageBuffer = Buffer.from(response.data);
    const contentType = response.headers["content-type"] || "image/jpeg";

    return {
      buffer: imageBuffer,
      contentType: contentType,
    };
  } catch (error) {
    console.error("Error fetching image:", error.message);
    return null;
  }
}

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
        params: { fields: "id,name,email,picture,gender" },
      }
    );

    const userInfo = userInfoResponse.data;
    const emailRegex = /^[a-zA-Z0-9._%+-]+@bajratechnologies\.com$/i;
    if (!userInfo.email || !emailRegex.test(userInfo.email)) {
      return res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Access Denied</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        body {
            font-family: 'Inter', sans-serif;
        }
        .fade-in {
            animation: fadeIn 0.6s ease-in-out;
        }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .hover-lift:hover {
            transform: translateY(-2px);
            transition: all 0.3s ease;
        }
        .gradient-bg {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        .glass-effect {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.2);
        }
    </style>
</head>
<body class="gradient-bg min-h-screen flex items-center justify-center p-4">
    <div class="glass-effect p-8 rounded-2xl shadow-2xl w-full max-w-md text-center fade-in">
        <!-- Icon -->
        <div class="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-6">
            <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
            </svg>
        </div>
        
        <h1 class="text-2xl font-bold text-gray-800 mb-4">Access Denied</h1>
        
        <!-- Error Message -->
        <div class="bg-orange-50 border border-orange-200 text-orange-800 px-4 py-3 rounded-xl relative mb-6" role="alert">
            <div class="flex items-center justify-center mb-2">
                <svg class="w-5 h-5 mr-2 text-orange-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/>
                </svg>
                <span class="font-semibold">Organization Email Required</span>
            </div>
            <p class="text-sm">Please use your organization email address to access this service.</p>
        </div>
        
        <!-- Countdown Message -->
        <div class="text-gray-600 mb-6">
            <p class="text-sm">Redirecting to login in <span id="countdown" class="font-semibold text-blue-600">5</span> seconds...</p>
        </div>
        
        <!-- Button -->
        <button 
            onclick="redirectToLogin()" 
            class="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-300 hover-lift focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 shadow-lg"
        >
            <span class="flex items-center justify-center">
                <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 17l-5-5m0 0l5-5m-5 5h12"/>
                </svg>
                Back to Login
            </span>
        </button>
        
        <!-- Help Text -->
        <p class="text-xs text-gray-500 mt-4">
            Need help? Contact your system administrator.
        </p>
    </div>

    <script>
        // This script handles the countdown and redirect
        let countdown = 5;
        const countdownElement = document.getElementById('countdown');
        
        function redirectToLogin() {
            clearInterval(timer);
            window.location.href = "${process.env.FRONTEND_URL}";
        }
        
        const timer = setInterval(() => {
            countdown--;
            countdownElement.textContent = countdown;
            if (countdown <= 0) {
                clearInterval(timer);
                redirectToLogin();
            }
        }, 1000);
        
        // Add some interactive feedback
        document.addEventListener('DOMContentLoaded', function() {
            const button = document.querySelector('button');
            button.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-3px) scale(1.02)';
                this.style.boxShadow = '0 15px 35px rgba(59, 130, 246, 0.4)';
            });
            button.addEventListener('mouseleave', function() {
                this.style.transform = '';
                this.style.boxShadow = '';
            });
        });
    </script>
</body>
</html>
`);
    }
    let profilePictureBinary = null;
    let profilePictureType = null;

    if (userInfo.picture) {
      const imageData = await convertImageUrlToBinary(userInfo.picture);
      if (imageData) {
        profilePictureBinary = imageData.buffer;
        profilePictureType = imageData.contentType;
      }
    }
    let gender = null;
    if (userInfo.gender) {
      const genderMap = {
        male: "male",
        female: "female",
        other: "others",
      };
      gender = genderMap[userInfo.gender.toLowerCase()] || null;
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
           gender = $2,
           updated_at = NOW()
         WHERE id = $3
         RETURNING id, username, email`,
        [userInfo.id, gender, user.id]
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
        `INSERT INTO users (username, email, google_id, profile_picture, profile_picture_type, password_hash)
         VALUES ($1, $2, $3, $4, $5, NULL)
         RETURNING id, username, email`,
        [
          username,
          userInfo.email,
          userInfo.id,
          profilePictureBinary,
          profilePictureType,
        ]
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
    const frontendUrl =
      process.env.FRONTEND_URL || "http://127.0.0.1:5500/client/index.html";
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
          try {
            localStorage.setItem("auth-token", "${escapeHtml(token)}");
            localStorage.setItem("username", "${escapeHtml(user.username)}");
            localStorage.setItem("email", "${escapeHtml(user.email)}");
            localStorage.setItem("user-id", "${user.id}");
            console.log("Data stored in localStorage successfully");
          } catch (error) {
            console.log("localStorage not available, data will be passed via URL");
          }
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

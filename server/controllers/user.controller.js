import userService from "../services/user.service.js";
import { ErrorHandler } from "../helpers/error.js";
import bcrypt from "bcrypt";
import { getprofileRoute } from "../queries/user.db.js";
const updateUserInitial = async (req, res) => {
  const { username, date_of_birth, gender } = req.body;
  const userId = req.params.id;

  if (!userId) {
    throw new ErrorHandler(400, "User ID is required");
  }

  try {
    const results = await userService.updateFirst({
      username,
      date_of_birth,
      gender,
      id: userId,
    });
    return res.status(200).json(results);
  } catch (error) {
    throw new ErrorHandler(error.statusCode, error.message);
  }
};

const updateUser = async (req, res, next) => {
  const { username, date_of_birth, gender } = req.body;
  const userId = req.userId;

  try {
    const updatePayload = {
      username,
      date_of_birth,
      gender,
      id: userId,
    };
    if (req.imageData) {
      updatePayload.profile_picture = req.imageData.buffer;
      updatePayload.profile_picture_type = req.imageData.mimetype;
    }

    const results = await userService.updateUser(updatePayload);
    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: results,
    });
  } catch (error) {
    next(new ErrorHandler(error.statusCode || 500, error.message));
  }
};

const updatePassword = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { oldpwd, newpwd } = req.body;

    // Validate input
    if (!oldpwd || !newpwd) {
      return next(
        new ErrorHandler(400, "Both old and new passwords are required")
      );
    }

    // Basic password strength check
    if (newpwd.length < 8) {
      return next(
        new ErrorHandler(400, "New password must be at least 8 characters long")
      );
    }

    const isValid = await userService.validate({ userid: userId, oldpwd });
    if (!isValid) {
      return next(new ErrorHandler(401, "Old password is incorrect"));
    }

    const hashedPassword = await bcrypt.hash(newpwd, 10);
    await userService.updatePassword(userId, hashedPassword);

    return res.status(200).json({ message: "Password updated successfully" });
  } catch (err) {
    console.error("Update password error:", err);
    return next(new ErrorHandler(500, "Failed to update password"));
  }
};

//to know if the user's password exist (doesn't exist for users logged in with google at first)
const getPasswordStatus = async (req, res, next) => {
  try {
    const userId = req.userId;
    const result = await userService.checkPasswordExists(userId);
    console.log("Password check result:", result);

    if (!result) {
      return res.status(404).json({ message: "User not found." });
    }

    console.log("Has password:", result.hasPassword);

    return res.status(200).json({ hasPassword: result.hasPassword });
  } catch (error) {
    console.log("Get password status error: ", error);
    return next(new ErrorHandler(500, "Failed to retrieve password status"));
  }
};

//to set password for google users
const setPassword = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { newpwd } = req.body;
    console.log(newpwd);

    if (!newpwd) {
      return next(new ErrorHandler(400, "New password is required"));
    }

    if (newpwd.length < 8) {
      return next(
        new ErrorHandler(400, "New password must be at least 8 characters long")
      );
    }

    const user = await userService.getUser(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (Boolean(user.password_hash && user.password_hash.trim())) {
      return next(new ErrorHandler(400, "User already has a password set"));
    }

    const hashedPassword = await bcrypt.hash(newpwd, 10);
    await userService.updatePassword(userId, hashedPassword);

    return res.status(200).json({ message: "Password set successfully" });
  } catch (error) {
    console.error("Set password error:", error);
    return next(new ErrorHandler(500, "Failed to set password"));
  }
};

const fetchUser = async (req, res) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required." });
    }

    const getData = await userService.getUser(userId);

    if (getData) {
      return res.status(200).json({ data: getData });
    } else {
      return res.status(404).json({ message: "User not found." });
    }
  } catch (error) {
    console.error("Error fetching user:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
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
const getProfileController = async (req, res) => {
  try {
    const userId = req.userId;
    const profileData = await getprofileRoute(userId);
    if ("error" in profileData && profileData.error === "User not found") {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }
    if ("error" in profileData) {
      return res.status(500).json({
        success: false,
        error: profileData.error,
      });
    }
    res.status(200).json({
      success: true,
      data: profileData.data,
    });
  } catch (error) {
    console.error("Error in profile controller:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
};

export {
  updateUser,
  deleteUser,
  fetchUser,
  updateUserInitial,
  updatePassword,
  getPasswordStatus,
  setPassword,
  getProfileController,
};

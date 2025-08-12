import pool from "../config/db.js";

export const getAllUsersDb = async () => {
  const { rows: users } = await pool.query(
    "SELECT id, username, email, gender, date_of_birth, created_at, updated_at FROM users"
  );
  return users;
};

export const createUserDb = async ({
  username,
  email,
  password_hash,
  profile_picture,
  profile_picture_type,
}) => {
  const { rows: user } = await pool.query(
    `INSERT INTO users (
       username,
       email,
       password_hash,
       profile_picture,
       profile_picture_type
     )
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, username, email, created_at`,
    [username, email, password_hash, profile_picture, profile_picture_type]
  );

  return user[0];
};

export const getUserByIdDb = async id => {
  const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
  const user = rows[0];

  if (!user) return null;
  let base64Image = null;
  if (user.profile_picture && user.profile_picture_type) {
    base64Image = `data:${user.profile_picture_type};base64,${user.profile_picture.toString("base64")}`;
  }

  return {
    id: user.id,
    username: user.username,
    email: user.email,
    gender: user.gender,
    date_of_birth: user.date_of_birth,
    created_at: user.created_at,
    updated_at: user.updated_at,
    profile_picture: base64Image,
    is_authenticated_from_google: !!user.google_id,
  };
};

export const checkUserPasswordExists = async id => {
  const { rows } = await pool.query(
    "SELECT password_hash FROM users WHERE id = $1",
    [id]
  );
  const user = rows[0];

  if (!user) return null;

  // Check if password_hash exists and is not empty
  const hasPassword = Boolean(
    user.password_hash && user.password_hash.trim() !== ""
  );

  return { hasPassword };
};

export const getUserByUsernameDb = async username => {
  const { rows: user } = await pool.query(
    "SELECT * FROM users WHERE LOWER(username) = LOWER($1)",
    [username]
  );
  return user[0];
};

export const getUserByEmailDb = async email => {
  const { rows: user } = await pool.query(
    "SELECT * FROM users WHERE LOWER(email) = LOWER($1)",
    [email]
  );
  return user[0];
};
export const deleteUserById = async userId => {
  try {
    const result = await pool.query("DELETE FROM users WHERE id = $1", [
      userId,
    ]);
    return result.rowCount > 0;
  } catch (error) {
    console.error("Error deleting user:", error);
    return false;
  }
};

export const updateUserDb = async ({
  username,
  date_of_birth,
  gender,
  id,
  profile_picture,
}) => {
  const { rows } = await pool.query(
    `UPDATE users
     SET username = $1, date_of_birth = $2, gender = $3, profile_picture = $5
     WHERE id = $4
     RETURNING id, username, date_of_birth, gender, profile_picture`,
    [username, date_of_birth, gender, id, profile_picture]
  );

  return rows[0];
};

export const getprofileRoute = async id => {
  try {
    const query = `
      SELECT 
        u.streak,
        COUNT(DISTINCT CASE WHEN f.is_fav = TRUE THEN f.game_id END) AS favorite_games_count,
        COUNT(DISTINCT CASE WHEN f.last_played IS NOT NULL THEN f.game_id END) AS played_games_count
      FROM 
        users u
      LEFT JOIN 
        favorites f ON u.id = f.user_id
      WHERE 
        u.id = $1
      GROUP BY 
        u.id, u.streak;
    `;

    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return { error: "User not found" };
    }

    return {
      success: true,
      data: {
        streak: result.rows[0].streak,
        favoriteGamesCount: parseInt(result.rows[0].favorite_games_count) || 0,
        playedGamesCount: parseInt(result.rows[0].played_games_count) || 0,
      },
    };
  } catch (error) {
    console.error("Error fetching profile:", error);
    return { error: "Failed to fetch profile data" };
  }
};

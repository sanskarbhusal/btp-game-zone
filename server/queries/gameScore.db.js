import pool from "../config/db.js";

// Save a new game score
export const saveGameScoreDb = async ({ user_id, game_id, score }) => {
  const { rows } = await pool.query(
    `INSERT INTO game_scores (user_id, game_id, score)
     VALUES ($1, $2, $3)
     RETURNING id, user_id, game_id, score, created_at`,
    [user_id, game_id, score]
  );
  return rows[0];
};

// Get highest score for a game by a user
export const getHighestScoreDb = async ({ user_id, game_id }) => {
  const { rows } = await pool.query(
    `SELECT MAX(score) AS highest_score
     FROM game_scores
     WHERE user_id = $1 AND game_id = $2`,
    [user_id, game_id]
  );
  return rows[0].highest_score;
};

import pool from "../config/db.js";

export const isValidTokenDb = async ({ token, email, currentDate }) => {
  const { rows } = await pool.query(
    `
        SELECT EXISTS(
          SELECT * FROM reset_tokens
          WHERE token = $1 AND email = $2 AND expires_at > $3 AND is_used = $4
        )
      `,
    [token, email, curDate, false],
  );
  return rows[0].exists;
};

export const setTokenStatusDb = async (email) => {
  await pool.query("UPDATE reset_tokens SET is_used = $1 WHERE email = $2", [
    true,
    email,
  ]);

  return true;
};

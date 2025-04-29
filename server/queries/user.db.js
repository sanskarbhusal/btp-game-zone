import pool from "../config/db.js";

export const getAllUsersDb = async () => {
  const { rows: users } = await pool.query(
    "SELECT id, username, email, gender, date_of_birth, created_at, updated_at FROM users",
  );
  return users;
};

export const createUserDb = async ({ username, email, password_hash }) => {
  const { rows: user } = await pool.query(
    `INSERT INTO users(username, email, password_hash)
       VALUES($1, $2, $3,)
       RETURNING id, username, email, created_at`,
    [username, email, password_hash],
  );
  return user[0];
};

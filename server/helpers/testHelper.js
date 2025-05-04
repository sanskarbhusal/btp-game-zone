import pool from "../config/db.js";

export const usersInDb = async () => {
  const users = await pool.query("SELECT * FROM users");
  return users.rows;
};

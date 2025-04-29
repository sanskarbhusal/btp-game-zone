import pool from "../config/db.js";

export const getAllUsersDb = async () => {
    const { rows: users } = await pool.query(
      "SELECT user_id, username, email, fullname, roles, address, city, state, country FROM users"
    );
    return users;
  };


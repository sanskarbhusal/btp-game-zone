import pool from "../config/db.js";

/**
 * Fetch all games with optional filters
 * @param {Object} filters - category: string, sort: string
 * @returns {Array} - Games list
 */
export const getAllGamesDb = async ({ category, sort }) => {
  const values = [];
  let query = `
    SELECT 
      g.id,
      g.title,
      g.image_url,
      g.description,
      b.batch_name,
      d.developer_name,
      STRING_AGG(DISTINCT c.category_name, ', ') AS categories,
      STRING_AGG(DISTINCT t.tag_name, ', ') AS tags
    FROM games g
    LEFT JOIN game_categories gc 
      ON g.id = gc.game_id
    LEFT JOIN categories c 
      ON gc.category_id = c.id
    LEFT JOIN batches b 
      ON g.batch_id = b.id
    LEFT JOIN developers d 
      ON g.developer_id = d.id
    LEFT JOIN game_tags gt 
      ON g.id = gt.game_id
    LEFT JOIN tags t 
      ON gt.tag_id = t.id
  `;

  const conditions = [];

  if (category) {
    values.push(`%${category}%`); // partial match
    conditions.push(`c.category_name ILIKE $${values.length}`);
  }

  if (conditions.length > 0) {
    query += " WHERE " + conditions.join(" AND ");
  }

  query += `
    GROUP BY g.id, g.title, g.image_url, g.description, b.batch_name, d.developer_name
  `;

  if (sort === "popular") {
    query += " ORDER BY g.play_count DESC";
  }
  if (sort === "new") {
    query += " ORDER BY g.release_date DESC";
  }

  const result = await pool.query(query, values);
  return result.rows;
};

export const getGamesByIdsDb = async (ids) => {
  if (!ids || !Array.isArray(ids) || ids.length === 0) return [];

  const values = ids;
  const placeholders = ids.map((_, i) => `$${i + 1}`).join(", ");

  const query = `
    SELECT 
      g.id,
      g.title,
      g.image_url,
      g.description,
      b.batch_name,
      d.developer_name,
      STRING_AGG(DISTINCT c.category_name, ', ') AS categories,
      STRING_AGG(DISTINCT t.tag_name, ', ') AS tags
    FROM games g
    LEFT JOIN game_categories gc ON g.id = gc.game_id
    LEFT JOIN categories c ON gc.category_id = c.id
    LEFT JOIN batches b ON g.batch_id = b.id
    LEFT JOIN developers d ON g.developer_id = d.id
    LEFT JOIN game_tags gt ON g.id = gt.game_id
    LEFT JOIN tags t ON gt.tag_id = t.id
    WHERE g.id IN (${placeholders})
    GROUP BY g.id, g.title, g.image_url, g.description, b.batch_name, d.developer_name
  `;

  const result = await pool.query(query, values);
  return result.rows;
};

export const getGameByIdDb = async (id) => {
  let query = `SELECT
    g.id AS game_id,
    g.title,
    g.release_date,
    g.play_count,
    g.description,
    g.image_url,
    g.game_slug,
    g.game_url, 
    g.game_control,
    g.created_at,
    g.updated_at,
    
    -- Foreign key names
    b.batch_name,
    d.developer_name,
    s.stack_name,
    
    -- Category info (handling multiple categories as array)
    ARRAY_AGG(DISTINCT c.category_name) AS categories,
    
    -- Tag info (optional, if you want to include tags too)
    ARRAY_AGG(DISTINCT t.tag_name) FILTER (WHERE t.id IS NOT NULL) AS tags
    
    FROM games g
    
    -- Join batch, developer, stack
    LEFT JOIN batches b ON g.batch_id = b.id
    LEFT JOIN developers d ON g.developer_id = d.id
    LEFT JOIN stacks s ON g.stack_id = s.id
    
    -- Join categories
    LEFT JOIN game_categories gc ON g.id = gc.game_id
    LEFT JOIN categories c ON gc.category_id = c.id
    
    -- Join tags
    LEFT JOIN game_tags gt ON g.id = gt.game_id
    LEFT JOIN tags t ON gt.tag_id = t.id
    
    WHERE g.id = $1
    GROUP BY g.id, b.batch_name, d.developer_name, s.stack_name`;

  const { rows: games } = await pool.query(query, [id]);
  return games[0];
};

const getPreviousPlayTime = async (id) => {
  let query = `
    SELECT last_played 
    FROM favorites 
    WHERE user_id = $1 
    ORDER BY last_played DESC 
    LIMIT 1;
  `;
  const { rows } = await pool.query(query, [id]);
  return rows.length > 0 ? rows[0].last_played : null;
};

export const saveStreak = async (userId) => {
  const previousPlayTime = await getPreviousPlayTime(userId);

  if (previousPlayTime == null) {
    return;
  }
  const now = new Date();
  const prevDate = new Date(previousPlayTime);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const lastPlayDate = new Date(
    prevDate.getFullYear(),
    prevDate.getMonth(),
    prevDate.getDate()
  );
  const timeDiff = today - lastPlayDate;
  const daysDiff = timeDiff / (1000 * 60 * 60 * 24);
  const { rows: userRows } = await pool.query(
    "SELECT streak FROM users WHERE id = $1",
    [userId]
  );

  let newStreak = 1;
  if (daysDiff === 1) {
    newStreak = (userRows[0]?.streak || 0) + 1;
  } else if (daysDiff === 0) {
    newStreak = userRows[0]?.streak || 1;
  }
  await pool.query(
    "UPDATE users SET streak = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2",
    [newStreak, userId]
  );
};

export const incrementPlayCount = async  (gameId, userId) => {
  const query = `
    INSERT INTO game_user_plays (game_id, user_id, play_count)
    VALUES ($1, $2, 1)
    ON CONFLICT (game_id, user_id)
    DO UPDATE SET
      play_count = game_user_plays.play_count + 1,
      updated_at = CURRENT_TIMESTAMP
    RETURNING play_count;
  `;

  try {
    const result = await pool.query(query, [gameId, userId]);
    return result.rows[0]; // returns the updated play_count
  } catch (err) {
    console.error('Error incrementing play_count:', err);
    throw err;
  }
}


export const setOnFavorite = async (userId, gameId) => {
  try {
    const query = `
      INSERT INTO favorites (user_id, game_id, is_fav, last_played)
      VALUES ($1, $2, FALSE, CURRENT_TIMESTAMP)
      ON CONFLICT (game_id, user_id)
      DO UPDATE SET 
        last_played = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP;
    `;

    await pool.query(query, [userId, gameId]);

    return { success: true, message: 'Favorite set/updated successfully' };
  } catch (err) {
    console.error('Error setting favorite:', err);
    throw err;
  }
};
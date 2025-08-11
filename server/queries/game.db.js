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

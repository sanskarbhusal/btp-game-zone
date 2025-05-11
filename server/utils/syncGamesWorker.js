import pool from "../config/db.js";
import fs from "fs";
import { parentPort } from "worker_threads";

// Get all directories in the given path
function getDirectories(path) {
  return fs.readdirSync(path).filter(function (file) {
    return fs.statSync(path + "/" + file).isDirectory();
  });
}

// Sync all games
const syncGames = async () => {
  // Get an array of directories for all games
  const gamePaths = getDirectories("./games");

  // Update game list in database
  updateGames(gamePaths);

  // Read all the manifest files from the game directories
  for (const path of gamePaths) {
    try {
      await fs.promises.access(`./games/${path}`, fs.constants.F_OK);
      const data = await fs.promises.readFile(
        `./games/${path}/manifest.json`,
        "utf-8"
      );

      const gameDetail = JSON.parse(data);

      // Load the game detail to database
      await loadGame(path, gameDetail);
    } catch (err) {
      console.error("Error:", err);
    }
  }
};

// Update the list of games in the database from the manifest file of all game directories
const updateGames = async (paths) => {
  if (!paths || paths.length === 0) {
    console.log("No paths provided. Skipping delete.");
    return;
  }

  try {
    await pool.query("BEGIN");

    // Delete from game_config and related games if the path is NOT in the paths array
    const query = `
      DELETE FROM games
      WHERE id IN (
        SELECT gc.game_id
        FROM game_config gc
        WHERE gc.path IS NOT NULL AND gc.path <> ALL ($1)
      )
    `;

    await pool.query(query, [paths]);

    await pool.query("COMMIT");
    console.log("Games and related configs deleted.");
  } catch (err) {
    await pool.query("ROLLBACK");
    console.error("Error deleting games:", err);
  }
};

// Insert or update the details of all games in the database from the manifest files
const loadGame = async (path, gameDetail) => {
  try {
    await pool.query("BEGIN");
    // Check if the stack exists
    const stackQuery = `SELECT id FROM stacks WHERE stack_name = $1;`;
    const stackCheckResult = await pool.query(stackQuery, [
      gameDetail.stackName,
    ]);

    let stackId;

    if (stackCheckResult.rows.length > 0) {
      stackId = stackCheckResult.rows[0].id;
    } else {
      // Batch not found - insert new
      const insertStackQuery = `INSERT INTO stacks (stack_name) VALUES ($1) RETURNING id;`;
      const insertStackResult = await pool.query(insertStackQuery, [
        gameDetail.stackName,
      ]);
      stackId = insertStackResult.rows[0].id;
    }

    // Check if the developer exists
    const batchQuery = `SELECT id FROM batches WHERE batch_name = $1;`;
    const batchCheckResult = await pool.query(batchQuery, [
      gameDetail.batchName,
    ]);

    let batchId;

    if (batchCheckResult.rows.length > 0) {
      batchId = batchCheckResult.rows[0].id;
    } else {
      // Batch not found - insert new
      const insertBatchQuery = `INSERT INTO batches (batch_name) VALUES ($1) RETURNING id;`;
      const insertBatchResult = await pool.query(insertBatchQuery, [
        gameDetail.batchName,
      ]);
      batchId = insertBatchResult.rows[0].id;
    }

    // Check if the developer exists
    const devCheckQuery = `SELECT id FROM developers WHERE developer_name = $1;`;
    const devCheckResult = await pool.query(devCheckQuery, [
      gameDetail.developer,
    ]);

    let developerId;

    if (devCheckResult.rows.length > 0) {
      developerId = devCheckResult.rows[0].id;
    } else {
      // Developer not found - insert new
      const insertDevQuery = `INSERT INTO developers (developer_name) VALUES ($1) RETURNING id;`;
      const insertDevResult = await pool.query(insertDevQuery, [
        gameDetail.developer,
      ]);
      developerId = insertDevResult.rows[0].id;
    }

    // Step 2: Check if the path already exists in game_config
    const checkQuery = "SELECT game_id FROM game_config WHERE path = $1;";
    const checkResult = await pool.query(checkQuery, [path]);

    let gameId;

    if (checkResult.rows.length > 0) {
      // Path exists - update the corresponding game
      gameId = checkResult.rows[0].game_id;

      const updateGameText = `
                UPDATE games SET
                  title = $1,
                  release_date = $2,
                  description = $3,
                  image_url = $4,
                  game_control = $5,
                  batch_id = $6,
                  developer_id = $7,
                  stack_id = $8,
                  game_url = $9,
                  id = $10,
                  game_slug = $11
                WHERE id = $12 RETURNING id;
              `;
      const updateGameValues = [
        gameDetail.title,
        gameDetail.releaseDate,
        gameDetail.description,
        gameDetail.thumbnail,
        gameDetail.gameControl,
        batchId,
        developerId,
        stackId,
        gameDetail.url,
        gameDetail.id,
        gameDetail.slug,
        gameId,
      ];
      const updateGameRes = await pool.query(updateGameText, updateGameValues);
      gameId = updateGameRes.rows[0].id;
      console.log(`Updated game with ID ${gameId}`);
    } else {
      // Path does not exist - insert new game
      const gameInsertText = `INSERT INTO games (id,
                title, release_date, description, image_url, game_control,
                batch_id, developer_id, stack_id, game_url, game_slug
              ) VALUES (
                $1, $2, $3, $4, $5,
                $6, $7, $8, $9, $10, $11
              ) RETURNING id;`;

      const gameValues = [
        gameDetail.id,
        gameDetail.title,
        gameDetail.releaseDate,
        gameDetail.description,
        gameDetail.thumbnail,
        gameDetail.gameControl,
        batchId,
        developerId,
        stackId,
        gameDetail.url,
        gameDetail.slug,
      ];

      const res = await pool.query(gameInsertText, gameValues);
      gameId = res.rows[0].id;

      // Insert into game_config
      const insertConfigText = `
                INSERT INTO game_config (path, game_id)
                VALUES ($1, $2);
              `;
      await pool.query(insertConfigText, [path, gameId]);
      console.log(`Inserted new game with ID ${gameId}`);
    }

    // Handle tags (many-to-many)
    if (Array.isArray(gameDetail.tags)) {
      // Normalize tag names (e.g., remove whitespace or lowercase if needed)
      const newTagNames = gameDetail.tags;

      // Get current tag IDs associated with the game
      const currentTagQuery = `
            SELECT tags.id, tags.tag_name
            FROM game_tags
            JOIN tags ON tags.id = game_tags.tag_id
            WHERE game_tags.game_id = $1;
          `;
      const currentTagsResult = await pool.query(currentTagQuery, [gameId]);

      const currentTagMap = new Map(
        currentTagsResult.rows.map((row) => [row.tag_name, row.id])
      );
      const currentTagNames = Array.from(currentTagMap.keys());

      // Determine which tags to remove
      const tagsToRemove = currentTagNames.filter(
        (tag) => !newTagNames.includes(tag)
      );
      if (tagsToRemove.length > 0) {
        const tagIdsToRemove = tagsToRemove.map((tag) =>
          currentTagMap.get(tag)
        );
        const deleteQuery = `
              DELETE FROM game_tags
              WHERE game_id = $1 AND tag_id = ANY($2::int[]);
            `;
        await pool.query(deleteQuery, [gameId, tagIdsToRemove]);
      }

      // Insert or re-insert all current tags
      for (const tagName of newTagNames) {
        // Check if tag exists
        const tagCheckQuery = `SELECT id FROM tags WHERE tag_name = $1;`;
        const tagCheckResult = await pool.query(tagCheckQuery, [tagName]);

        let tagId;
        if (tagCheckResult.rows.length > 0) {
          tagId = tagCheckResult.rows[0].id;
        } else {
          const insertTagQuery = `INSERT INTO tags (tag_name) VALUES ($1) RETURNING id;`;
          const insertTagResult = await pool.query(insertTagQuery, [tagName]);
          tagId = insertTagResult.rows[0].id;
        }

        // Link tag to game in game_tags table (if not already linked)
        const gameTagInsertQuery = `
              INSERT INTO game_tags (game_id, tag_id)
              VALUES ($1, $2)
              ON CONFLICT DO NOTHING;
            `;
        await pool.query(gameTagInsertQuery, [gameId, tagId]);
      }
    }

    // Handle categories (many-to-many)
    if (Array.isArray(gameDetail.categories)) {
      const newCategoryNames = gameDetail.categories;

      // Get current category names and IDs linked to this game
      const currentCategoryQuery = `
            SELECT categories.id, categories.category_name
            FROM game_categories
            JOIN categories ON categories.id = game_categories.category_id
            WHERE game_categories.game_id = $1;
          `;
      const currentCategoriesResult = await pool.query(currentCategoryQuery, [
        gameId,
      ]);

      const currentCategoryMap = new Map(
        currentCategoriesResult.rows.map((row) => [row.category_name, row.id])
      );
      const currentCategoryNames = Array.from(currentCategoryMap.keys());

      // Remove categories that are no longer in the input
      const categoriesToRemove = currentCategoryNames.filter(
        (name) => !newCategoryNames.includes(name)
      );
      if (categoriesToRemove.length > 0) {
        const categoryIdsToRemove = categoriesToRemove.map((name) =>
          currentCategoryMap.get(name)
        );
        const deleteQuery = `
              DELETE FROM game_categories
              WHERE game_id = $1 AND category_id = ANY($2::int[]);
            `;
        await pool.query(deleteQuery, [gameId, categoryIdsToRemove]);
      }

      // Insert or link current categories
      for (const categoryName of newCategoryNames) {
        // Check if category exists
        const categoryCheckQuery = `SELECT id FROM categories WHERE category_name = $1;`;
        const categoryCheckResult = await pool.query(categoryCheckQuery, [
          categoryName,
        ]);

        let categoryId;
        if (categoryCheckResult.rows.length > 0) {
          categoryId = categoryCheckResult.rows[0].id;
        } else {
          const insertCategoryQuery = `INSERT INTO categories (category_name) VALUES ($1) RETURNING id;`;
          const insertCategoryResult = await pool.query(insertCategoryQuery, [
            categoryName,
          ]);
          categoryId = insertCategoryResult.rows[0].id;
        }

        // Link category to game in game_categories
        const insertLinkQuery = `
              INSERT INTO game_categories (game_id, category_id)
              VALUES ($1, $2)
              ON CONFLICT DO NOTHING;
            `;
        await pool.query(insertLinkQuery, [gameId, categoryId]);
      }
    }
    await pool.query("COMMIT");
  } catch (err) {
    await pool.query("ROLLBACK");
    console.error("Insert/update error", err);
  }
};

parentPort.on("message", (data) => {
  // Perform heavy computation
  syncGames();
  parentPort.postMessage("Success");
});

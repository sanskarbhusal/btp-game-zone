import dotenv from "dotenv";
import http from "http";
import app from "./app.js";
import { logger } from "./utils/logger.js";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: `${__dirname}/.env` });

const server = http.createServer(app);

const PORT = process.env.PORT || 8000;

server.listen(PORT, () => logger.info(`Server running on port: ${PORT}`));

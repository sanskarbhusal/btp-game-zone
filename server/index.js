import dotenv from "dotenv";
import app from "./app.js";
import { logger } from "./utils/logger.js";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";
import fs from "fs";
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
//the lower case is used to ensure that production , staging remains case insensative
const nodeEnv = process.env.NODE_ENV.toLowerCase();
let envPath = ""

if (["production", "staging"].includes(nodeEnv)){
    envPath = `${__dirname}/.env.${nodeEnv}`
    const filepath =resolve(__dirname , envPath) 
    if (! fs.existsSync(filepath) ){
       throw new Error(`${envPath} not found..`)
    }
}
else  {
	envPath =`${__dirname}/.env`   
}
dotenv.config({ path: envPath });

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => logger.info(`Server running on port: ${PORT}`));

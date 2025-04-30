import express from "express";
import cors from "cors";
import routes from "./routes/index.js";
import unknownEndpoint from "./middlewares/unknownEndpoint.js";
import { handleError } from "./helpers/error.js";

const app = express();

app.set("trust proxy", 1);
app.use(cors({ credentials: true, origin: true }));
app.use(express.json());

app.use("/api", routes);

app.get("/", (_, res) =>
  res.send("<h1 style='text-align: center'>BTP GAME ZONE API</h1>"),
);

// Prevent "unknown endpoint" error for browser's automatic /favicon.ico request
app.get("/favicon.ico", (req, res) => res.status(204).end());

app.use(unknownEndpoint);
app.use(handleError);

export default app;

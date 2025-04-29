import { Router } from "express";
import { createAccount } from "../controllers/auth.controller.js";

const router = Router();

router.post("/signup", createAccount);

export default router;

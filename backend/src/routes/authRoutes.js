import express from "express";
import { AuthController } from "../controllers/authController.js";

const router = express.Router();

router.post("/login", AuthController.login);
router.get("/verify", AuthController.verify);
router.post("/update-profile", AuthController.updateProfile);

export default router;

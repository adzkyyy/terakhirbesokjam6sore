import express from "express";
import { ThresholdsController } from "../controllers/thresholdsController.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

router.get("/", ThresholdsController.list);
// Protect creating thresholds (Control page) with auth middleware
router.post("/", verifyToken, ThresholdsController.create);
router.get("/latest", ThresholdsController.latest);

export default router;

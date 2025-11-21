import express from "express";
import { ReadingsController } from "../controllers/readingsController.js";

const router = express.Router();

// Readings endpoints are public (used by Monitoring). Keep POST for simulator/public ingestion.
router.get("/", ReadingsController.list);
router.post("/", ReadingsController.create);
router.get("/latest", ReadingsController.latest);

export default router;

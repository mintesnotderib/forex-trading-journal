
import express from "express";

import { getAnalytics } from "../controllers/analyticsController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// All analytics routes require authentication
router.use(protect);

// Get analytics for a selected trading account
router.get("/", getAnalytics);

export default router;

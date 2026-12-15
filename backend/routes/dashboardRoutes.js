
import express from "express";

import { getDashboardAnalytics } from "../controllers/dashboardController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// All dashboard routes require authentication.
router.use(protect);

// Get analytics for the selected trading account.
router.get("/", getDashboardAnalytics);

export default router;

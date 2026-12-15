
import express from "express";

import { getCalendarData } from "../controllers/calendarController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Every calendar request requires authentication.
router.use(protect);

// Get calendar data for a selected account and month.
router.get("/", getCalendarData);

export default router;

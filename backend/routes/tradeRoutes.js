
import express from "express";

import {
  createTrade,
  getTrades,
  getTradeById,
  updateTrade,
  deleteTrade,
  uploadTradeScreenshots,
  deleteTradeScreenshot,
} from "../controllers/tradeController.js";

import protect from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// All trade routes require authentication
router.use(protect);

// Create a new trade
router.post("/", createTrade);

// Get all trades belonging to the logged-in user
router.get("/", getTrades);

// Upload screenshots (maximum 5 images per request)
router.post(
  "/:id/screenshots",
  upload.array("screenshots", 5),
  uploadTradeScreenshots
);

// Delete one screenshot
router.delete(
  "/:id/screenshots/:screenshotId",
  deleteTradeScreenshot
);

// Get one specific trade
router.get("/:id", getTradeById);

// Update a trade
router.put("/:id", updateTrade);

// Delete a trade
router.delete("/:id", deleteTrade);

export default router;

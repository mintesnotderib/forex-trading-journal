
import express from "express";

import {
  createStrategy,
  getStrategies,
  getStrategyPerformances,
  getStrategyById,
  updateStrategy,
  deleteStrategy,
} from "../controllers/strategyController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// All strategy routes require authentication
router.use(protect);

// Create a strategy
router.post("/", createStrategy);

// Get all strategies
router.get("/", getStrategies);

// Get performance analytics for all strategies
router.get("/performance", getStrategyPerformances);

// Get one strategy
router.get("/:id", getStrategyById);

// Update a strategy
router.put("/:id", updateStrategy);

// Delete a strategy
router.delete("/:id", deleteStrategy);

export default router;

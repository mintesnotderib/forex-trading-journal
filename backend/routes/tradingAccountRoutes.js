
import express from "express";

import {
  createTradingAccount,
  getTradingAccounts,
  updateTradingAccount,
  deleteTradingAccount,
} from "../controllers/tradingAccountController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// All trading account routes require authentication
router.use(protect);

// Create a trading account
router.post("/", createTradingAccount);

// Get all accounts belonging to the logged-in user
router.get("/", getTradingAccounts);

// Update a trading account
router.put("/:id", updateTradingAccount);

// Delete a trading account
router.delete("/:id", deleteTradingAccount);

export default router;

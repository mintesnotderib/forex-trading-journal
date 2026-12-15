
import express from "express";

import {
  registerUser,
  loginUser,
  getMe,
  updateMe,
} from "../controllers/authController.js";

import upload from "../middleware/uploadMiddleware.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Register
router.post(
  "/register",
  upload.single("profilePicture"),
  registerUser
);

// Login
router.post("/login", loginUser);

// Get logged-in user
router.get("/me", protect, getMe);

// Update logged-in user's profile
router.patch("/me", protect, updateMe);

export default router;

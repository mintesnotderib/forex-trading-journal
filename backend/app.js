
import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import tradingAccountRoutes from "./routes/tradingAccountRoutes.js";
import tradeRoutes from "./routes/tradeRoutes.js";
import strategyRoutes from "./routes/strategyRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import calendarRoutes from "./routes/calendarRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Forex Trading Journal API is running!",
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is healthy.",
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/accounts", tradingAccountRoutes);
app.use("/api/trades", tradeRoutes);
app.use("/api/strategies", strategyRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/calendar", calendarRoutes);

export default app;

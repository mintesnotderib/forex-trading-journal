
import mongoose from "mongoose";
import Trade from "../models/Trade.js";
import TradingAccount from "../models/TradingAccount.js";

// GET /api/calendar?accountId=...&year=2026&month=12
export const getCalendarData = async (req, res) => {
  try {
    const { accountId, year, month } = req.query;

    // Validate required query parameters.
    if (!accountId || !year || !month) {
      return res.status(400).json({
        success: false,
        message: "Please provide accountId, year, and month.",
      });
    }

    if (!mongoose.isValidObjectId(accountId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trading account ID.",
      });
    }

    const selectedYear = Number(year);
    const selectedMonth = Number(month);

    if (
      !Number.isInteger(selectedYear) ||
      selectedYear < 2000 ||
      selectedYear > 2100 ||
      !Number.isInteger(selectedMonth) ||
      selectedMonth < 1 ||
      selectedMonth > 12
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid year and month.",
      });
    }

    // Confirm that this account belongs to the logged-in user.
    const account = await TradingAccount.findOne({
      _id: accountId,
      user: req.user._id,
    }).select("accountName accountType currency startingBalance");

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Trading account not found.",
      });
    }

    // Calculate the beginning and end of the selected month.
    const startDate = new Date(
      Date.UTC(selectedYear, selectedMonth - 1, 1)
    );

    const endDate = new Date(
      Date.UTC(selectedYear, selectedMonth, 1)
    );

    // Get trades entered or closed during the selected month.
    const trades = await Trade.find({
      user: req.user._id,
      tradingAccount: account._id,
      $or: [
        {
          tradeDate: {
            $gte: startDate,
            $lt: endDate,
          },
        },
        {
          closeDate: {
            $gte: startDate,
            $lt: endDate,
          },
        },
      ],
    })
      .select(
        "pair direction entryPrice exitPrice lotSize realizedPL tradeStatus result tradeDate closeDate session strategy strategyId"
      )
      .populate("strategyId", "name")
      .sort({ tradeDate: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      account,
      year: selectedYear,
      month: selectedMonth,
      count: trades.length,
      trades,
    });
  } catch (error) {
    console.error("Get calendar data error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve calendar data.",
    });
  }
};

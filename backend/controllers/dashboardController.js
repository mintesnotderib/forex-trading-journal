
import mongoose from "mongoose";
import Trade from "../models/Trade.js";
import TradingAccount from "../models/TradingAccount.js";

// GET /api/dashboard?accountId=...
// Get dashboard analytics for one account belonging to the logged-in user.
export const getDashboardAnalytics = async (req, res) => {
  try {
    const { accountId } = req.query;

    // An account must be selected.
    if (!accountId) {
      return res.status(400).json({
        success: false,
        message: "Please select a trading account.",
      });
    }

    // Validate the MongoDB account ID.
    if (!mongoose.isValidObjectId(accountId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trading account ID.",
      });
    }

    // Find the selected account and verify its owner.
    const account = await TradingAccount.findOne({
      _id: accountId,
      user: req.user._id,
    }).select(
      "accountName broker accountType currency startingBalance status"
    );

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Trading account not found.",
      });
    }

    // Only retrieve trades belonging to this user and account.
    const match = {
      user: new mongoose.Types.ObjectId(req.user._id),
      tradingAccount: new mongoose.Types.ObjectId(accountId),
    };

    // Calculate dashboard analytics in MongoDB.
    const analytics = await Trade.aggregate([
      { $match: match },
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,

                totalTrades: { $sum: 1 },

                openTrades: {
                  $sum: {
                    $cond: [
                      { $eq: ["$tradeStatus", "Open"] },
                      1,
                      0,
                    ],
                  },
                },

                closedTrades: {
                  $sum: {
                    $cond: [
                      { $eq: ["$tradeStatus", "Closed"] },
                      1,
                      0,
                    ],
                  },
                },

                wins: {
                  $sum: {
                    $cond: [
                      {
                        $and: [
                          { $eq: ["$tradeStatus", "Closed"] },
                          { $gt: ["$realizedPL", 0] },
                        ],
                      },
                      1,
                      0,
                    ],
                  },
                },

                losses: {
                  $sum: {
                    $cond: [
                      {
                        $and: [
                          { $eq: ["$tradeStatus", "Closed"] },
                          { $lt: ["$realizedPL", 0] },
                        ],
                      },
                      1,
                      0,
                    ],
                  },
                },

                breakeven: {
                  $sum: {
                    $cond: [
                      {
                        $and: [
                          { $eq: ["$tradeStatus", "Closed"] },
                          { $eq: ["$realizedPL", 0] },
                        ],
                      },
                      1,
                      0,
                    ],
                  },
                },

                totalPL: {
                  $sum: {
                    $cond: [
                      { $eq: ["$tradeStatus", "Closed"] },
                      "$realizedPL",
                      0,
                    ],
                  },
                },

                averageR: {
                  $avg: {
                    $cond: [
                      {
                        $and: [
                          { $eq: ["$tradeStatus", "Closed"] },
                          { $gt: ["$riskAmount", 0] },
                        ],
                      },
                      {
                        $divide: ["$realizedPL", "$riskAmount"],
                      },
                      null,
                    ],
                  },
                },
              },
            },
          ],

          pairPerformance: [
            {
              $match: {
                tradeStatus: "Closed",
              },
            },
            {
              $group: {
                _id: "$pair",
                totalTrades: { $sum: 1 },
                totalPL: { $sum: "$realizedPL" },
                wins: {
                  $sum: {
                    $cond: [
                      { $gt: ["$realizedPL", 0] },
                      1,
                      0,
                    ],
                  },
                },
              },
            },
            {
              $sort: {
                totalPL: -1,
              },
            },
          ],

          dailyPL: [
            {
              $match: {
                tradeStatus: "Closed",
              },
            },
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: { $ifNull: ["$closeDate", "$tradeDate"] },
                  },
                },
                profit: { $sum: "$realizedPL" },
              },
            },
            {
              $sort: {
                _id: 1,
              },
            },
          ],
        },
      },
    ]);

    const result = analytics[0];

    // Provide default values when the account has no trades.
    const stats = result.summary[0] || {
      totalTrades: 0,
      openTrades: 0,
      closedTrades: 0,
      wins: 0,
      losses: 0,
      breakeven: 0,
      totalPL: 0,
      averageR: null,
    };

    // Calculate win rate.
    const winRate =
      stats.closedTrades > 0
        ? (stats.wins / stats.closedTrades) * 100
        : 0;

    // Calculate the account's current balance.
    const currentBalance =
      account.startingBalance + stats.totalPL;

    // Build the equity curve with the starting balance as its first point.
    let runningBalance = account.startingBalance;

    const equityCurve = [
      {
        date: "Start",
        dailyPL: 0,
        balance: runningBalance,
      },

      ...result.dailyPL.map((day) => {
        runningBalance += day.profit;

        return {
          date: day._id,
          dailyPL: day.profit,
          balance: runningBalance,
        };
      }),
    ];

    // Get the five most recent trades.
    const recentTrades = await Trade.find(match)
      .select(
        "pair direction entryPrice exitPrice lotSize realizedPL tradeStatus result tradeDate closeDate strategy"
      )
      .sort({ tradeDate: -1 })
      .limit(5)
      .lean();

    // Return dashboard data.
    return res.status(200).json({
      success: true,

      account: {
        id: account._id,
        accountName: account.accountName,
        broker: account.broker,
        accountType: account.accountType,
        currency: account.currency,
        startingBalance: account.startingBalance,
        currentBalance,
        status: account.status,
      },

      statistics: {
        totalTrades: stats.totalTrades,
        openTrades: stats.openTrades,
        closedTrades: stats.closedTrades,
        wins: stats.wins,
        losses: stats.losses,
        breakeven: stats.breakeven,
        winRate,
        totalPL: stats.totalPL,
        averageR: stats.averageR ?? 0,
      },

      bestPair: result.pairPerformance[0] || null,

      pairPerformance: result.pairPerformance,

      equityCurve,

      recentTrades,
    });
  } catch (error) {
    console.error("Dashboard analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve dashboard analytics.",
    });
  }
};

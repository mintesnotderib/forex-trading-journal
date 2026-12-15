
import mongoose from "mongoose";

import Trade from "../models/Trade.js";
import TradingAccount from "../models/TradingAccount.js";

// @desc    Get analytics for a selected trading account
// @route   GET /api/analytics?accountId=...
// @access  Private
export const getAnalytics = async (req, res) => {
  try {
    const { accountId } = req.query;

    // 1. Validate account ID
    if (!accountId) {
      return res.status(400).json({
        success: false,
        message: "Please provide a trading account ID.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(accountId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trading account ID.",
      });
    }

    // 2. Verify that the account belongs to the logged-in user
    const account = await TradingAccount.findOne({
      _id: accountId,
      user: req.user._id,
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Trading account not found.",
      });
    }

    // 3. Create the filter for this user's selected account
    const matchStage = {
      user: new mongoose.Types.ObjectId(req.user._id),
      tradingAccount: new mongoose.Types.ObjectId(accountId),
    };

    // 4. Calculate analytics using MongoDB aggregation
    const result = await Trade.aggregate([
      {
        $match: matchStage,
      },

      {
        $facet: {
          // --------------------------------
          // OVERALL SUMMARY
          // --------------------------------
          summary: [
            {
              $group: {
                _id: null,

                totalTrades: {
                  $sum: 1,
                },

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
                          { $eq: ["$result", "Win"] },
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
                          { $eq: ["$result", "Loss"] },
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
                          { $eq: ["$result", "Break-even"] },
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
                      { $ifNull: ["$realizedPL", 0] },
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
                        $divide: [
                          { $ifNull: ["$realizedPL", 0] },
                          "$riskAmount",
                        ],
                      },
                      null,
                    ],
                  },
                },
              },
            },
          ],

          // --------------------------------
          // DAILY PROFIT AND LOSS
          // --------------------------------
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
                    date: {
                      $ifNull: ["$closeDate", "$tradeDate"],
                    },
                  },
                },

                profit: {
                  $sum: {
                    $ifNull: ["$realizedPL", 0],
                  },
                },

                trades: {
                  $sum: 1,
                },
              },
            },
            {
              $sort: {
                _id: 1,
              },
            },
          ],

          // --------------------------------
          // MONTHLY PROFIT AND LOSS
          // --------------------------------
          monthlyPL: [
            {
              $match: {
                tradeStatus: "Closed",
              },
            },
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: "%Y-%m",
                    date: {
                      $ifNull: ["$closeDate", "$tradeDate"],
                    },
                  },
                },

                profit: {
                  $sum: {
                    $ifNull: ["$realizedPL", 0],
                  },
                },

                trades: {
                  $sum: 1,
                },
              },
            },
            {
              $sort: {
                _id: 1,
              },
            },
          ],

          // --------------------------------
          // CURRENCY PAIR PERFORMANCE
          // --------------------------------
          pairPerformance: [
            {
              $match: {
                tradeStatus: "Closed",
              },
            },
            {
              $group: {
                _id: "$pair",

                totalTrades: {
                  $sum: 1,
                },

                totalPL: {
                  $sum: {
                    $ifNull: ["$realizedPL", 0],
                  },
                },

                wins: {
                  $sum: {
                    $cond: [
                      { $eq: ["$result", "Win"] },
                      1,
                      0,
                    ],
                  },
                },

                losses: {
                  $sum: {
                    $cond: [
                      { $eq: ["$result", "Loss"] },
                      1,
                      0,
                    ],
                  },
                },

                breakeven: {
                  $sum: {
                    $cond: [
                      { $eq: ["$result", "Break-even"] },
                      1,
                      0,
                    ],
                  },
                },
              },
            },
            {
              $addFields: {
                winRate: {
                  $cond: [
                    { $gt: ["$totalTrades", 0] },
                    {
                      $multiply: [
                        {
                          $divide: ["$wins", "$totalTrades"],
                        },
                        100,
                      ],
                    },
                    0,
                  ],
                },
              },
            },
            {
              $sort: {
                totalPL: -1,
              },
            },
          ],

          // --------------------------------
          // WIN / LOSS / BREAKEVEN DISTRIBUTION
          // --------------------------------
          resultDistribution: [
            {
              $match: {
                tradeStatus: "Closed",
                result: {
                  $in: ["Win", "Loss", "Break-even"],
                },
              },
            },
            {
              $group: {
                _id: "$result",

                count: {
                  $sum: 1,
                },
              },
            },
          ],

          // --------------------------------
          // STRATEGY PERFORMANCE
          // --------------------------------
          strategyPerformance: [
            {
              $match: {
                strategyId: {
                  $ne: null,
                },
              },
            },
            {
              $group: {
                _id: "$strategyId",

                totalTrades: {
                  $sum: 1,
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
                          { $eq: ["$result", "Win"] },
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
                          { $eq: ["$result", "Loss"] },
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
                      { $ifNull: ["$realizedPL", 0] },
                      0,
                    ],
                  },
                },
              },
            },
            {
              $lookup: {
                from: "strategies",
                localField: "_id",
                foreignField: "_id",
                as: "strategy",
              },
            },
            {
              $project: {
                _id: 0,

                strategyId: "$_id",

                strategyName: {
                  $ifNull: [
                    {
                      $arrayElemAt: ["$strategy.name", 0],
                    },
                    "Deleted strategy",
                  ],
                },

                totalTrades: 1,
                closedTrades: 1,
                wins: 1,
                losses: 1,
                totalPL: 1,

                winRate: {
                  $cond: [
                    { $gt: ["$closedTrades", 0] },
                    {
                      $multiply: [
                        {
                          $divide: [
                            "$wins",
                            "$closedTrades",
                          ],
                        },
                        100,
                      ],
                    },
                    0,
                  ],
                },
              },
            },
            {
              $sort: {
                totalPL: -1,
              },
            },
          ],
        },
      },
    ]);

    // 5. Get summary information
    const summary = result[0].summary[0] || {
      totalTrades: 0,
      openTrades: 0,
      closedTrades: 0,
      wins: 0,
      losses: 0,
      breakeven: 0,
      totalPL: 0,
      averageR: 0,
    };

    // 6. Calculate overall win rate
    const winRate =
      summary.closedTrades > 0
        ? (summary.wins / summary.closedTrades) * 100
        : 0;

    // 7. Get currency pair performance
    const pairPerformance = result[0].pairPerformance;

    // 8. Identify the best-performing pair
    const bestPair =
      pairPerformance.length > 0
        ? pairPerformance[0]
        : null;

    // 9. Return analytics
    return res.status(200).json({
      success: true,

      account: {
        _id: account._id,
        accountName: account.accountName,
        currency: account.currency,
        startingBalance: account.startingBalance,
      },

      summary: {
        ...summary,
        averageR: summary.averageR || 0,
        winRate,
      },

      dailyPL: result[0].dailyPL,

      monthlyPL: result[0].monthlyPL,

      pairPerformance,

      resultDistribution: result[0].resultDistribution,

      strategyPerformance: result[0].strategyPerformance,

      bestPair,
    });
  } catch (error) {
    console.error("Analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve trading analytics.",
    });
  }
};

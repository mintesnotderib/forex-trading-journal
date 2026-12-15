
import mongoose from "mongoose";
import Strategy from "../models/Strategy.js";
import Trade from "../models/Trade.js";

// Fields users are allowed to create or update.
const allowedFields = [
  "name",
  "description",
  "pairs",
  "timeframe",
  "marketConditions",
  "entryRules",
  "exitRules",
  "riskManagement",
  "status",
];

// Check whether an ID is a valid MongoDB ObjectId.
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Prepare and validate incoming strategy data.
const prepareStrategyData = (body) => {
  const data = {};

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }

  // Validate strategy name.
  if (
    data.name !== undefined &&
    (typeof data.name !== "string" || !data.name.trim())
  ) {
    throw new Error("Strategy name is required.");
  }

  if (data.name !== undefined) {
    data.name = data.name.trim();
  }

  // Validate text fields.
  const textFields = [
    "description",
    "timeframe",
    "marketConditions",
  ];

  for (const field of textFields) {
    if (
      data[field] !== undefined &&
      typeof data[field] !== "string"
    ) {
      throw new Error(`${field} must be text.`);
    }

    if (data[field] !== undefined) {
      data[field] = data[field].trim();
    }
  }

  // Validate array fields.
  const arrayFields = [
    "pairs",
    "entryRules",
    "exitRules",
    "riskManagement",
  ];

  for (const field of arrayFields) {
    if (data[field] !== undefined) {
      if (
        !Array.isArray(data[field]) ||
        !data[field].every(
          (item) => typeof item === "string"
        )
      ) {
        throw new Error(
          `${field} must be an array of text values.`
        );
      }

      data[field] = data[field]
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }

  // Normalize currency pairs.
  if (data.pairs) {
    data.pairs = data.pairs.map((pair) =>
      pair.toUpperCase()
    );
  }

  return data;
};

// Handle duplicate strategy names.
const handleDuplicateError = (res) => {
  return res.status(409).json({
    success: false,
    message: "You already have a strategy with this name.",
  });
};

// @desc    Create a strategy
// @route   POST /api/strategies
// @access  Private
export const createStrategy = async (req, res) => {
  try {
    const data = prepareStrategyData(req.body);

    if (!data.name) {
      return res.status(400).json({
        success: false,
        message: "Strategy name is required.",
      });
    }

    const strategy = await Strategy.create({
      ...data,
      user: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Strategy created successfully.",
      strategy,
    });
  } catch (error) {
    if (error.code === 11000) {
      return handleDuplicateError(res);
    }

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all strategies belonging to the logged-in user
// @route   GET /api/strategies
// @access  Private
export const getStrategies = async (req, res) => {
  try {
    const strategies = await Strategy.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: strategies.length,
      strategies,
    });
  } catch (error) {
    console.error("Get strategies error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve strategies.",
    });
  }
};

// @desc    Get performance analytics for all user strategies
// @route   GET /api/strategies/performance
// @access  Private
export const getStrategyPerformances = async (req, res) => {
  try {
    const performances = await Trade.aggregate([
      // Only include this user's trades linked to a saved strategy.
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user._id),
          strategyId: { $ne: null },
        },
      },

      // Group trades by strategy.
      {
        $group: {
          _id: "$strategyId",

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
        },
      },

      // Calculate win rate and average profit/loss.
      {
        $project: {
          _id: 0,

          strategyId: "$_id",

          totalTrades: 1,
          openTrades: 1,
          closedTrades: 1,
          wins: 1,
          losses: 1,
          breakeven: 1,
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

          averagePL: {
            $cond: [
              { $gt: ["$closedTrades", 0] },
              {
                $divide: [
                  "$totalPL",
                  "$closedTrades",
                ],
              },
              0,
            ],
          },
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      count: performances.length,
      performances,
    });
  } catch (error) {
    console.error("Get strategy performances error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve strategy performances.",
    });
  }
};

// @desc    Get one strategy
// @route   GET /api/strategies/:id
// @access  Private
export const getStrategyById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid strategy ID.",
      });
    }

    const strategy = await Strategy.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!strategy) {
      return res.status(404).json({
        success: false,
        message: "Strategy not found.",
      });
    }

    return res.status(200).json({
      success: true,
      strategy,
    });
  } catch (error) {
    console.error("Get strategy error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve strategy.",
    });
  }
};

// @desc    Update a strategy
// @route   PUT /api/strategies/:id
// @access  Private
export const updateStrategy = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid strategy ID.",
      });
    }

    const data = prepareStrategyData(req.body);

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update.",
      });
    }

    const strategy = await Strategy.findOneAndUpdate(
      {
        _id: id,
        user: req.user._id,
      },
      data,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!strategy) {
      return res.status(404).json({
        success: false,
        message: "Strategy not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Strategy updated successfully.",
      strategy,
    });
  } catch (error) {
    console.error("Update strategy error:", error);

    if (error.code === 11000) {
      return handleDuplicateError(res);
    }

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete a strategy without deleting its trading history
// @route   DELETE /api/strategies/:id
// @access  Private
export const deleteStrategy = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid strategy ID.",
      });
    }

    // Find the strategy belonging to the logged-in user.
    const strategy = await Strategy.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!strategy) {
      return res.status(404).json({
        success: false,
        message: "Strategy not found.",
      });
    }

    // Clear the strategy reference from associated trades.
    // Keep the old strategy name for historical records.
    const updateResult = await Trade.updateMany(
      {
        user: req.user._id,
        strategyId: strategy._id,
      },
      {
        $set: {
          strategyId: null,
        },
      }
    );

    // Delete the strategy after updating its trade references.
    await strategy.deleteOne();

    return res.status(200).json({
      success: true,
      message:
        "Strategy deleted successfully. Historical trade records have been preserved.",
      affectedTrades: updateResult.modifiedCount,
    });
  } catch (error) {
    console.error("Delete strategy error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete strategy.",
    });
  }
};

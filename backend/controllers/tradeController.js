
import mongoose from "mongoose";
import Trade from "../models/Trade.js";
import TradingAccount from "../models/TradingAccount.js";
import Strategy from "../models/Strategy.js";
import cloudinary from "../config/cloudinary.js";

// Fields accepted when creating a trade.
const createFields = [
  "stopLoss",
  "takeProfit",
  "riskAmount",
  "realizedPL",
  "tradeStatus",
  "exitPrice",
  "tradeDate",
  "closeDate",
  "session",
  "strategy",
  "strategyId",
  "notes",
  "emotions",
  "mistakes",
  "lessons",
];

// Fields editable while a trade is still open.
const openTradeFields = [
  "pair",
  "direction",
  "entryPrice",
  "stopLoss",
  "takeProfit",
  "lotSize",
  "riskAmount",
  "tradeDate",
  "session",
  "strategy",
  "strategyId",
  "notes",
  "emotions",
  "mistakes",
  "lessons",
];

// Fields editable after a trade has been closed.
const closedTradeFields = [
  "strategy",
  "strategyId",
  "notes",
  "emotions",
  "mistakes",
  "lessons",
];

const closingFields = [
  "tradeStatus",
  "exitPrice",
  "realizedPL",
  "closeDate",
];

const calculateResult = (realizedPL) => {
  if (realizedPL > 0) return "Win";
  if (realizedPL < 0) return "Loss";
  return "Break-even";
};

const isValidDate = (value) => {
  return value && !Number.isNaN(new Date(value).getTime());
};

const validateTradeDate = (tradeDate) => {
  if (!isValidDate(tradeDate)) {
    return "Please provide a valid trade date.";
  }

  const selectedDate = new Date(tradeDate);
  const today = new Date();

  selectedDate.setHours(0, 0, 0, 0);
  today.setHours(23, 59, 59, 999);

  if (selectedDate > today) {
    return "Trade date cannot be in the future.";
  }

  return null;
};

const validateCloseDate = (tradeDate, closeDate) => {
  if (!isValidDate(closeDate)) {
    return "Please provide a valid close date.";
  }

  const tradeDay = new Date(tradeDate);
  const closeDay = new Date(closeDate);

  tradeDay.setHours(0, 0, 0, 0);
  closeDay.setHours(0, 0, 0, 0);

  if (closeDay < tradeDay) {
    return "Close date cannot be earlier than trade date.";
  }

  const today = new Date();
  today.setHours(23, 59, 59, 999);

  if (closeDay > today) {
    return "Close date cannot be in the future.";
  }

  return null;
};

// Assign a strategy that belongs to the logged-in user.
const assignStrategy = async (target, source, userId) => {
  const hasStrategyId = Object.prototype.hasOwnProperty.call(
    source,
    "strategyId"
  );

  const hasStrategyName = Object.prototype.hasOwnProperty.call(
    source,
    "strategy"
  );

  // No strategy information was provided.
  if (!hasStrategyId && !hasStrategyName) {
    return;
  }

  // Explicitly remove the strategy association.
  if (
    hasStrategyId &&
    (source.strategyId === null || source.strategyId === "")
  ) {
    target.strategyId = null;
    target.strategy = "";
    return;
  }

  let selectedStrategy = null;

  // Prefer the strategy ID when one is provided.
  if (hasStrategyId) {
    if (!mongoose.isValidObjectId(source.strategyId)) {
      const error = new Error("Invalid strategy ID.");
      error.statusCode = 400;
      throw error;
    }

    selectedStrategy = await Strategy.findOne({
      _id: source.strategyId,
      user: userId,
    });

    if (!selectedStrategy) {
      const error = new Error(
        "Strategy not found or you do not have permission to use it."
      );
      error.statusCode = 404;
      throw error;
    }
  } else if (hasStrategyName) {
    // Backward compatibility with the old strategy-name field.
    const strategyName = String(source.strategy || "").trim();

    if (!strategyName) {
      target.strategyId = null;
      target.strategy = "";
      return;
    }

    selectedStrategy = await Strategy.findOne({
      user: userId,
      name: strategyName,
    });

    // Preserve old strategy text if no saved strategy matches.
    if (!selectedStrategy) {
      target.strategyId = null;
      target.strategy = strategyName;
      return;
    }
  }

  target.strategyId = selectedStrategy._id;
  target.strategy = selectedStrategy.name;
};

// Upload an image to Cloudinary using its memory buffer.
const uploadToCloudinary = (file, tradeId) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `forex-trading-journal/trades/${tradeId}`,
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        if (!result) {
          return reject(new Error("Cloudinary returned no upload result."));
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(file.buffer);
  });
};

// POST /api/trades
// Create a new trade.
export const createTrade = async (req, res) => {
  try {
    const {
      tradingAccount,
      pair,
      direction,
      entryPrice,
      lotSize,
      ...otherData
    } = req.body;

    if (
      !tradingAccount ||
      !pair ||
      !direction ||
      entryPrice === undefined ||
      lotSize === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required trade information.",
      });
    }

    if (!mongoose.isValidObjectId(tradingAccount)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trading account ID.",
      });
    }

    const account = await TradingAccount.findOne({
      _id: tradingAccount,
      user: req.user._id,
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Trading account not found.",
      });
    }

    const tradeData = {};

    for (const field of createFields) {
      if (otherData[field] !== undefined) {
        tradeData[field] = otherData[field];
      }
    }

    // Validate and assign the selected strategy.
    await assignStrategy(tradeData, otherData, req.user._id);

    const status = tradeData.tradeStatus || "Closed";

    if (!["Open", "Closed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trade status.",
      });
    }

    if (status === "Closed") {
      if (
        tradeData.exitPrice === undefined ||
        tradeData.exitPrice === null ||
        tradeData.realizedPL === undefined ||
        tradeData.realizedPL === null
      ) {
        return res.status(400).json({
          success: false,
          message: "Closed trades require an exit price and realized P/L.",
        });
      }

      if (!tradeData.closeDate) {
        tradeData.closeDate = new Date();
      }
    } else {
      tradeData.exitPrice = null;
      tradeData.realizedPL = 0;
      tradeData.closeDate = null;
      tradeData.result = null;
    }

    const trade = await Trade.create({
      ...tradeData,
      user: req.user._id,
      tradingAccount: account._id,
      pair,
      direction,
      entryPrice,
      lotSize,
    });

    if (trade.tradeStatus === "Closed") {
      const dateError = validateCloseDate(
        trade.tradeDate,
        trade.closeDate
      );

      if (dateError) {
        await Trade.findByIdAndDelete(trade._id);

        return res.status(400).json({
          success: false,
          message: dateError,
        });
      }

      trade.result = calculateResult(trade.realizedPL);
      await trade.save();
    } else {
      const dateError = validateTradeDate(trade.tradeDate);

      if (dateError) {
        await Trade.findByIdAndDelete(trade._id);

        return res.status(400).json({
          success: false,
          message: dateError,
        });
      }
    }

    return res.status(201).json({
      success: true,
      message: "Trade created successfully.",
      trade,
    });
  } catch (error) {
    console.error("Create trade error:", error);

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create trade.",
    });
  }
};

// GET /api/trades
// Get all trades belonging to the logged-in user.
export const getTrades = async (req, res) => {
  try {
    const trades = await Trade.find({
      user: req.user._id,
    })
      .populate("tradingAccount", "accountName accountType currency")
      .populate("strategyId", "name description status")
      .sort({ tradeDate: -1 });

    return res.status(200).json({
      success: true,
      count: trades.length,
      trades,
    });
  } catch (error) {
    console.error("Get trades error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve trades.",
    });
  }
};

// GET /api/trades/:id
// Get one trade belonging to the logged-in user.
export const getTradeById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trade ID.",
      });
    }

    const trade = await Trade.findOne({
      _id: id,
      user: req.user._id,
    })
      .populate("tradingAccount", "accountName accountType currency")
      .populate("strategyId", "name description status");

    if (!trade) {
      return res.status(404).json({
        success: false,
        message: "Trade not found.",
      });
    }

    return res.status(200).json({
      success: true,
      trade,
    });
  } catch (error) {
    console.error("Get trade error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve trade.",
    });
  }
};

// PUT /api/trades/:id
// Update a trade, or close an open trade.
export const updateTrade = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trade ID.",
      });
    }

    const trade = await Trade.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!trade) {
      return res.status(404).json({
        success: false,
        message: "Trade not found.",
      });
    }

    const requestedFields = Object.keys(req.body);

    if (requestedFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one field to update.",
      });
    }

    // A closed trade can only receive journal-detail changes.
    if (trade.tradeStatus === "Closed") {
      const forbiddenFields = requestedFields.filter(
        (field) => !closedTradeFields.includes(field)
      );

      if (forbiddenFields.length > 0) {
        return res.status(403).json({
          success: false,
          message:
            "This trade is closed. Its execution details cannot be changed through normal editing.",
          protectedFields: forbiddenFields,
        });
      }

      for (const field of closedTradeFields) {
        if (req.body[field] !== undefined) {
          trade[field] = req.body[field];
        }
      }

      await assignStrategy(trade, req.body, req.user._id);

      await trade.save();

      return res.status(200).json({
        success: true,
        message: "Closed trade journal details updated successfully.",
        trade,
      });
    }

    // An open trade can be closed, but it cannot be reopened or have
    // its closing information edited through the normal edit operation.
    if (req.body.tradeStatus !== undefined) {
      if (req.body.tradeStatus !== "Closed") {
        return res.status(400).json({
          success: false,
          message: "Invalid trade status change.",
        });
      }

      const invalidClosingRequest = requestedFields.some(
        (field) => !closingFields.includes(field)
      );

      if (invalidClosingRequest) {
        return res.status(400).json({
          success: false,
          message:
            "Closing a trade must be a separate operation. Do not combine it with other edits.",
        });
      }

      const { exitPrice, realizedPL, closeDate } = req.body;

      if (
        exitPrice === undefined ||
        exitPrice === null ||
        !Number.isFinite(Number(exitPrice)) ||
        Number(exitPrice) <= 0 ||
        realizedPL === undefined ||
        realizedPL === null ||
        !Number.isFinite(Number(realizedPL))
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid exit price and realized P/L.",
        });
      }

      trade.exitPrice = Number(exitPrice);
      trade.realizedPL = Number(realizedPL);
      trade.closeDate = closeDate || new Date();

      const dateError = validateCloseDate(
        trade.tradeDate,
        trade.closeDate
      );

      if (dateError) {
        return res.status(400).json({
          success: false,
          message: dateError,
        });
      }

      trade.tradeStatus = "Closed";
      trade.result = calculateResult(trade.realizedPL);

      await trade.save();

      return res.status(200).json({
        success: true,
        message: "Trade closed successfully.",
        trade,
      });
    }

    // Normal editing of an open trade.
    const forbiddenFields = requestedFields.filter(
      (field) => !openTradeFields.includes(field)
    );

    if (forbiddenFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "One or more fields cannot be changed in this operation.",
        invalidFields: forbiddenFields,
      });
    }

    for (const field of openTradeFields) {
      if (req.body[field] !== undefined) {
        trade[field] = req.body[field];
      }
    }

    await assignStrategy(trade, req.body, req.user._id);

    const dateError = validateTradeDate(trade.tradeDate);

    if (dateError) {
      return res.status(400).json({
        success: false,
        message: dateError,
      });
    }

    await trade.save();

    return res.status(200).json({
      success: true,
      message: "Open trade updated successfully.",
      trade,
    });
  } catch (error) {
    console.error("Update trade error:", error);

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update trade.",
    });
  }
};

// DELETE /api/trades/:id
// Delete a trade belonging to the logged-in user.
export const deleteTrade = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trade ID.",
      });
    }

    const trade = await Trade.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!trade) {
      return res.status(404).json({
        success: false,
        message: "Trade not found.",
      });
    }

    // Also remove the trade's screenshots from Cloudinary.
    for (const screenshot of trade.screenshots || []) {
      try {
        await cloudinary.uploader.destroy(screenshot.publicId);
      } catch (cloudinaryError) {
        console.error(
          "Cloudinary cleanup error:",
          cloudinaryError
        );
      }
    }

    return res.status(200).json({
      success: true,
      message: "Trade deleted successfully.",
    });
  } catch (error) {
    console.error("Delete trade error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete trade.",
    });
  }
};

// POST /api/trades/:id/screenshots
// Upload screenshots to a trade belonging to the logged-in user.
export const uploadTradeScreenshots = async (req, res) => {
  const uploadedImages = [];

  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trade ID.",
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one screenshot.",
      });
    }

    const trade = await Trade.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!trade) {
      return res.status(404).json({
        success: false,
        message: "Trade not found.",
      });
    }

    const maximumScreenshots = 10;
    const currentCount = trade.screenshots.length;
    const newCount = req.files.length;

    if (currentCount + newCount > maximumScreenshots) {
      return res.status(400).json({
        success: false,
        message: `You can attach a maximum of ${maximumScreenshots} screenshots to one trade. You currently have ${currentCount}.`,
      });
    }

    // Upload images one by one.
    for (const file of req.files) {
      const image = await uploadToCloudinary(file, trade._id);
      uploadedImages.push(image);
    }

    // Save screenshot references in MongoDB.
    trade.screenshots.push(...uploadedImages);

    await trade.save();

    return res.status(200).json({
      success: true,
      message: "Screenshots uploaded successfully.",
      screenshots: trade.screenshots,
      trade,
    });
  } catch (error) {
    console.error("Upload trade screenshots error:", error);

    // Clean up uploaded Cloudinary images if saving fails.
    for (const image of uploadedImages) {
      try {
        await cloudinary.uploader.destroy(image.publicId);
      } catch (cleanupError) {
        console.error(
          "Cloudinary cleanup error:",
          cleanupError
        );
      }
    }

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to upload screenshots.",
    });
  }
};

// DELETE /api/trades/:id/screenshots/:screenshotId
// Delete one screenshot from a trade.
export const deleteTradeScreenshot = async (req, res) => {
  try {
    const { id, screenshotId } = req.params;

    if (
      !mongoose.isValidObjectId(id) ||
      !mongoose.isValidObjectId(screenshotId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid trade or screenshot ID.",
      });
    }

    const trade = await Trade.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!trade) {
      return res.status(404).json({
        success: false,
        message: "Trade not found.",
      });
    }

    const screenshot = trade.screenshots.id(screenshotId);

    if (!screenshot) {
      return res.status(404).json({
        success: false,
        message: "Screenshot not found.",
      });
    }

    const publicId = screenshot.publicId;

    // Remove the screenshot reference from MongoDB first.
    trade.screenshots.pull(screenshotId);

    await trade.save();

    // Delete the actual image from Cloudinary.
    try {
      const result = await cloudinary.uploader.destroy(publicId);

      if (result.result !== "ok" && result.result !== "not found") {
        console.error("Cloudinary deletion result:", result);

        return res.status(200).json({
          success: true,
          message:
            "Screenshot removed from your journal, but Cloudinary cleanup needs attention.",
          cleanupPending: true,
          trade,
        });
      }
    } catch (cloudinaryError) {
      console.error(
        "Cloudinary screenshot deletion error:",
        cloudinaryError
      );

      return res.status(200).json({
        success: true,
        message:
          "Screenshot removed from your journal, but Cloudinary cleanup needs attention.",
        cleanupPending: true,
        trade,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Screenshot deleted successfully.",
      trade,
    });
  } catch (error) {
    console.error("Delete trade screenshot error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete screenshot.",
    });
  }
};

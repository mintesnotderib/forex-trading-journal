
import mongoose from "mongoose";

const tradeSchema = new mongoose.Schema(
  {
    // The user who created this trade
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // The trading account used for this trade
    tradingAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TradingAccount",
      required: true,
    },

    // Basic trade information
    pair: {
      type: String,
      required: [true, "Currency pair is required"],
      uppercase: true,
      trim: true,
      maxlength: 20,
    },

    direction: {
      type: String,
      enum: ["BUY", "SELL"],
      required: true,
    },

    // Entry and exit information
    entryPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    exitPrice: {
      type: Number,
      min: 0,
      default: null,
    },

    stopLoss: {
      type: Number,
      min: 0,
      default: null,
    },

    takeProfit: {
      type: Number,
      min: 0,
      default: null,
    },

    lotSize: {
      type: Number,
      required: true,
      min: 0.01,
    },

    // Financial information
    riskAmount: {
      type: Number,
      min: 0,
      default: 0,
    },

    realizedPL: {
      type: Number,
      default: 0,
    },

    // Trade status and result
    tradeStatus: {
      type: String,
      enum: ["Open", "Closed"],
      default: "Closed",
    },

    result: {
      type: String,
      enum: ["Win", "Loss", "Break-even"],
      default: null,
    },

    // Trading schedule
    tradeDate: {
      type: Date,
      required: true,
      default: Date.now,
    },

    closeDate: {
      type: Date,
      default: null,
    },

    session: {
      type: String,
      enum: [
        "Asian",
        "London",
        "New York",
        "London/New York",
        "Other",
      ],
      default: "Other",
    },

    // Legacy strategy name
    // Kept so existing trades continue working
    strategy: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    // Reference to the actual Strategy document
    strategyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Strategy",
      default: null,
    },

    // Journal information
    notes: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: "",
    },

    emotions: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    mistakes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    lessons: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    // Trade screenshots stored in Cloudinary
    screenshots: [
      {
        url: {
          type: String,
          required: true,
        },
        publicId: {
          type: String,
          required: true,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Helpful indexes
tradeSchema.index({ user: 1, tradeDate: -1 });

tradeSchema.index({
  user: 1,
  strategyId: 1,
  tradeDate: -1,
});

const Trade = mongoose.model("Trade", tradeSchema);

export default Trade;

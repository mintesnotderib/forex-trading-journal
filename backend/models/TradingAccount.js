
import mongoose from "mongoose";

const tradingAccountSchema = new mongoose.Schema(
  {
    // The user who owns this trading account
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Account name
    accountName: {
      type: String,
      required: [true, "Account name is required"],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    // Broker or prop firm name
    broker: {
      type: String,
      trim: true,
      maxlength: 60,
      default: "",
    },

    // Type of trading account
    accountType: {
      type: String,
      enum: ["Demo", "Live", "Prop Firm"],
      required: true,
    },

    // Account currency
    currency: {
      type: String,
      enum: ["USD", "EUR", "GBP", "JPY", "AUD", "CAD", "CHF", "NZD"],
      default: "USD",
      required: true,
    },

    // Initial account balance
    startingBalance: {
      type: Number,
      required: [true, "Starting balance is required"],
      min: [0, "Starting balance cannot be negative"],
    },

    // Optional description
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    // Account status
    status: {
      type: String,
      enum: ["Active", "Archived"],
      default: "Active",
    },
  },
  {
    timestamps: true,
  }
);

const TradingAccount = mongoose.model(
  "TradingAccount",
  tradingAccountSchema
);

export default TradingAccount;

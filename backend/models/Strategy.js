
import mongoose from "mongoose";

const strategySchema = new mongoose.Schema(
  {
    // The user who owns this strategy
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Basic information
    name: {
      type: String,
      required: [true, "Strategy name is required."],
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    // Markets where this strategy is used
    pairs: {
      type: [String],
      default: [],
    },

    timeframe: {
      type: String,
      trim: true,
      default: "",
    },

    // Strategy rules
    marketConditions: {
      type: String,
      trim: true,
      default: "",
    },

    entryRules: {
      type: [String],
      default: [],
    },

    exitRules: {
      type: [String],
      default: [],
    },

    riskManagement: {
      type: [String],
      default: [],
    },

    // Strategy status
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
  },
  {
    timestamps: true,
  }
);

// Prevent the same user from creating duplicate strategy names.
// Different users can still use the same strategy name.
strategySchema.index(
  { user: 1, name: 1 },
  { unique: true }
);

const Strategy = mongoose.model("Strategy", strategySchema);

export default Strategy;

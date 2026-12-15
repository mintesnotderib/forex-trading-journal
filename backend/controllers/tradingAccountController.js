
import TradingAccount from "../models/TradingAccount.js";

// @desc    Create a trading account
// @route   POST /api/accounts
// @access  Private
export const createTradingAccount = async (req, res) => {
  try {
    const {
      accountName,
      broker,
      accountType,
      currency,
      startingBalance,
      description,
    } = req.body;

    // Validate required fields
    if (
      !accountName ||
      !accountType ||
      !currency ||
      startingBalance === undefined ||
      startingBalance === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required account information.",
      });
    }

    // Create the account and assign it to the logged-in user
    const account = await TradingAccount.create({
      user: req.user._id,
      accountName,
      broker,
      accountType,
      currency,
      startingBalance,
      description,
    });

    return res.status(201).json({
      success: true,
      message: "Trading account created successfully.",
      account,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create trading account.",
    });
  }
};


// @desc    Get all accounts belonging to logged-in user
// @route   GET /api/accounts
// @access  Private
export const getTradingAccounts = async (req, res) => {
  try {
    const accounts = await TradingAccount.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: accounts.length,
      accounts,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve trading accounts.",
    });
  }
};


// @desc    Update a trading account
// @route   PUT /api/accounts/:id
// @access  Private
export const updateTradingAccount = async (req, res) => {
  try {
    const {
      accountName,
      broker,
      accountType,
      currency,
      startingBalance,
      description,
      status,
    } = req.body;

    // Only allow these fields to be updated
    const updates = {};

    if (accountName !== undefined) updates.accountName = accountName;
    if (broker !== undefined) updates.broker = broker;
    if (accountType !== undefined) updates.accountType = accountType;
    if (currency !== undefined) updates.currency = currency;
    if (startingBalance !== undefined) {
      updates.startingBalance = startingBalance;
    }
    if (description !== undefined) updates.description = description;
    if (status !== undefined) updates.status = status;

    const account = await TradingAccount.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Trading account not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Trading account updated successfully.",
      account,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update trading account.",
    });
  }
};


// @desc    Delete a trading account
// @route   DELETE /api/accounts/:id
// @access  Private
export const deleteTradingAccount = async (req, res) => {
  try {
    const account = await TradingAccount.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Trading account not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Trading account deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete trading account.",
    });
  }
};

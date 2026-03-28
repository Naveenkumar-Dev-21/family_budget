import asyncHandler from 'express-async-handler';
import Transaction from '../models/Transaction.js';
import { parseBankCSV } from '../utils/bankParser.js';

// @desc    Upload and parse bank statement
// @route   POST /api/bank/upload
// @access  Private
const uploadStatement = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('No file uploaded');
  }

  const transactions = parseBankCSV(req.file.buffer);

  // Auto-add to database (optional, or send back to frontend for review)
  const savedTransactions = await Promise.all(transactions.map(async (tx) => {
    return await Transaction.create({
      ...tx,
      user: req.user._id,
      family: req.user.familyId,
      source: 'bank_statement',
      isApproved: true,
      approvalStatus: 'approved',
    });
  }));

  res.status(201).json(savedTransactions);
});

export { uploadStatement };

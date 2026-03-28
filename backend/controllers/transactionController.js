import asyncHandler from 'express-async-handler';
import Transaction from '../models/Transaction.js';
import Family from '../models/Family.js';
import Request from '../models/Request.js';
import Notification from '../models/Notification.js';

// @desc    Add a new transaction
// @route   POST /api/transactions
// @access  Private
const addTransaction = asyncHandler(async (req, res) => {
  const { amount, type, category, categoryId, description, date } = req.body;

  if (!req.user.familyId) {
    res.status(400);
    throw new Error('User does not belong to a family');
  }

  // New logic: if categoryId is provided but category is not, try to fetch category name
  let finalCategory = category;
  if (!finalCategory && categoryId) {
    const Category = (await import('../models/Category.js')).default;
    const cat = await Category.findById(categoryId);
    if (cat) finalCategory = cat.name;
  }

  if (!finalCategory) {
    res.status(400);
    throw new Error('Category name or ID is required');
  }

  const family = await Family.findById(req.user.familyId);
  const threshold = family.settings.approvalThreshold;

  let isApproved = true;
  let approvalStatus = 'approved';

  // Check for child role and threshold
  if (req.user.role === 'child' || (type === 'expense' && amount > threshold)) {
    isApproved = false;
    approvalStatus = 'pending';
  }

  const transaction = await Transaction.create({
    user: req.user._id,
    family: req.user.familyId,
    amount,
    type,
    category: finalCategory,
    categoryId,
    description,
    date,
    isApproved,
    approvalStatus,
  });

  if (transaction) {
    if (!isApproved) {
      // Create a request for admin approval
      await Request.create({
        fromUser: req.user._id,
        toFamily: req.user.familyId,
        type: 'expense_approval',
        data: {
          amount,
          category,
          description,
          date,
          transactionId: transaction._id,
        },
      });

      // Notify Admin
      const admin = await Family.findById(req.user.familyId).populate('admin');
      await Notification.create({
        user: admin.admin._id,
        title: 'New Approval Request',
        message: `${req.user.name} added an expense of ${amount} for ${category} that requires your approval.`,
        type: 'approval_request',
        link: '/admin/approvals',
      });
    }

    res.status(201).json(transaction);
  } else {
    res.status(400);
    throw new Error('Invalid transaction data');
  }
});

// @desc    Get all transactions for the family
// @route   GET /api/transactions
// @access  Private
const getTransactions = asyncHandler(async (req, res) => {
  const transactions = await Transaction.find({ 
    family: req.user.familyId,
    approvalStatus: 'approved'
  })
  .populate('user', 'name role')
  .sort({ date: -1 });

  res.json(transactions);
});

// @desc    Get pending transactions (for admin)
// @route   GET /api/transactions/pending
// @access  Private
const getPendingTransactions = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') {
    res.status(401);
    throw new Error('Not authorized as an admin');
  }

  const transactions = await Transaction.find({ 
    family: req.user.familyId,
    approvalStatus: 'pending'
  })
  .populate('user', 'name role')
  .sort({ createdAt: -1 });

  res.json(transactions);
});

// @desc    Update a transaction
// @route   PUT /api/transactions/:id
// @access  Private
const updateTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findById(req.params.id);

  if (transaction) {
    if (transaction.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(401);
      throw new Error('Not authorized');
    }

    transaction.amount = req.body.amount || transaction.amount;
    transaction.type = req.body.type || transaction.type;
    transaction.category = req.body.category || transaction.category;
    transaction.categoryId = req.body.categoryId || transaction.categoryId;
    transaction.description = req.body.description || transaction.description;
    transaction.date = req.body.date || transaction.date;

    const updatedTransaction = await transaction.save();
    res.json(updatedTransaction);
  } else {
    res.status(404);
    throw new Error('Transaction not found');
  }
});

// @desc    Delete a transaction
// @route   DELETE /api/transactions/:id
// @access  Private
const deleteTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findById(req.params.id);

  if (transaction) {
    if (transaction.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(401);
      throw new Error('Not authorized');
    }

    await transaction.deleteOne();
    res.json({ message: 'Transaction removed' });
  } else {
    res.status(404);
    throw new Error('Transaction not found');
  }
});

export { addTransaction, getTransactions, getPendingTransactions, updateTransaction, deleteTransaction };

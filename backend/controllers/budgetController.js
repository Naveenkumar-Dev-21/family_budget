import asyncHandler from 'express-async-handler';
import Budget from '../models/Budget.js';
import Transaction from '../models/Transaction.js';

// @desc    Create or update budget
// @route   POST /api/budgets
// @access  Private
const setBudget = asyncHandler(async (req, res) => {
  const { category, limit, month, year } = req.body;

  const budget = await Budget.findOneAndUpdate(
    { family: req.user.familyId, category, month, year },
    { limit },
    { upsert: true, new: true }
  );

  res.status(201).json(budget);
});

// @desc    Get all budgets for family with status
// @route   GET /api/budgets
// @access  Private
const getBudgets = asyncHandler(async (req, res) => {
  const { month, year } = req.query;

  const budgets = await Budget.find({ 
    family: req.user.familyId, 
    month: month || new Date().getMonth() + 1,
    year: year || new Date().getFullYear()
  });

  // Calculate actual spending for each category
  const results = await Promise.all(budgets.map(async (budget) => {
    const transactions = await Transaction.find({
      family: req.user.familyId,
      category: budget.category,
      type: 'expense',
      approvalStatus: 'approved',
      date: {
        $gte: new Date(budget.year, budget.month - 1, 1),
        $lt: new Date(budget.year, budget.month, 1),
      }
    });

    const spent = transactions.reduce((acc, curr) => acc + curr.amount, 0);

    return {
      ...budget._doc,
      spent,
      remaining: budget.limit - spent,
      percent: (spent / budget.limit) * 100
    };
  }));

  res.json(results);
});

export { setBudget, getBudgets };

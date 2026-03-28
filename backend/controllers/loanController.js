import asyncHandler from 'express-async-handler';
import Loan from '../models/Loan.js';
import Transaction from '../models/Transaction.js';

// @desc    Calculate EMI and create a loan
// @route   POST /api/loans
// @access  Private
const createLoan = asyncHandler(async (req, res) => {
  const { title, principal, interestRate, tenure, startDate } = req.body;

  // EMI Formula: [P * r * (1 + r)^n] / [((1 + r)^n) - 1]
  // P = principal, r = monthly interest rate, n = tenure in months
  const monthlyRate = (interestRate / 100) / 12;
  const emiAmount = (principal * monthlyRate * Math.pow(1 + monthlyRate, tenure)) / (Math.pow(1 + monthlyRate, tenure) - 1);

  const loan = await Loan.create({
    family: req.user.familyId,
    title,
    principal,
    interestRate,
    tenure,
    startDate,
    emiAmount: Math.round(emiAmount),
    remainingBalance: principal,
    payments: Array.from({ length: tenure }, (_, i) => {
      const date = new Date(startDate);
      date.setMonth(date.getMonth() + i);
      return {
        month: date.getMonth() + 1,
        year: date.getFullYear(),
        amount: Math.round(emiAmount),
        status: 'pending',
      };
    })
  });

  res.status(201).json(loan);
});

// @desc    Pay EMI (Auto-add as transaction)
// @route   POST /api/loans/:loanId/pay/:emiId
// @access  Private
const payEMI = asyncHandler(async (req, res) => {
  const loan = await Loan.findById(req.params.loanId);

  if (loan) {
    const emi = loan.payments.id(req.params.emiId);
    if (emi && emi.status === 'pending') {
      emi.status = 'paid';
      emi.paidDate = new Date();
      
      // Calculate remaining balance (simplified)
      loan.remainingBalance -= (emi.amount - (loan.remainingBalance * (loan.interestRate / 100 / 12)));
      
      // Add as transaction
      await Transaction.create({
        user: req.user._id,
        family: req.user.familyId,
        type: 'expense',
        amount: emi.amount,
        category: 'EMI',
        description: `EMI payment for ${loan.title}`,
        date: emi.paidDate,
        source: 'loan_emi',
        isApproved: true, // EMI payments are pre-approved
        approvalStatus: 'approved',
      });

      await loan.save();
      res.json(loan);
    } else {
      res.status(400);
      throw new Error('EMI already paid or invalid');
    }
  } else {
    res.status(404);
    throw new Error('Loan not found');
  }
});

// @desc    Get all loans for family
// @route   GET /api/loans
// @access  Private
const getLoans = asyncHandler(async (req, res) => {
  const loans = await Loan.find({ family: req.user.familyId });
  res.json(loans);
});

export { createLoan, payEMI, getLoans };

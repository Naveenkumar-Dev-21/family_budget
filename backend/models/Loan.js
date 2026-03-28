import mongoose from 'mongoose';

const loanSchema = new mongoose.Schema({
  family: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Family',
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  principal: {
    type: Number,
    required: true,
  },
  interestRate: {
    type: Number, // Annual interest rate in %
    required: true,
  },
  tenure: {
    type: Number, // In months
    required: true,
  },
  startDate: {
    type: Date,
    required: true,
  },
  emiAmount: {
    type: Number,
    required: true,
  },
  remainingBalance: {
    type: Number,
    required: true,
  },
  payments: [{
    month: Number,
    year: Number,
    amount: Number,
    paidDate: Date,
    status: { type: String, enum: ['pending', 'paid'], default: 'pending' }
  }],
}, {
  timestamps: true,
});

const Loan = mongoose.model('Loan', loanSchema);
export default Loan;

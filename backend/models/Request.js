import mongoose from 'mongoose';

const requestSchema = new mongoose.Schema({
  fromUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  toFamily: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Family',
    required: true,
  },
  type: {
    type: String,
    enum: ['expense_approval', 'family_join'],
    required: true,
  },
  data: {
    amount: Number,
    category: String,
    description: String,
    date: Date,
    transactionId: mongoose.Schema.Types.ObjectId, // For expense approval
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
}, {
  timestamps: true,
});

const Request = mongoose.model('Request', requestSchema);
export default Request;

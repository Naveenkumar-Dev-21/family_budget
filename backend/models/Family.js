import mongoose from 'mongoose';

const familySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  admin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  inviteCode: {
    type: String,
    unique: true,
  },
  settings: {
    currency: { type: String, default: 'INR' },
    approvalThreshold: { type: Number, default: 5000 },
  }
}, {
  timestamps: true,
});

const Family = mongoose.model('Family', familySchema);
export default Family;

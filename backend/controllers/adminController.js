import asyncHandler from 'express-async-handler';
import Request from '../models/Request.js';
import Transaction from '../models/Transaction.js';
import Notification from '../models/Notification.js';

// @desc    Approve or Reject a request
// @route   POST /api/admin/requests/:id
// @access  Private/Admin
const handleRequest = asyncHandler(async (req, res) => {
  const { status } = req.body; // 'approved' or 'rejected'
  const request = await Request.findById(req.params.id);

  if (request) {
    request.status = status;
    await request.save();

    if (request.type === 'expense_approval' && request.data.transactionId) {
      const transaction = await Transaction.findById(request.data.transactionId);
      if (transaction) {
        transaction.approvalStatus = status;
        transaction.isApproved = status === 'approved';
        await transaction.save();

        // Notify user
        await Notification.create({
          user: request.fromUser,
          title: `Expense ${status}`,
          message: `Your expense of ${request.data.amount} for ${request.data.category} has been ${status} by the head of family.`,
          type: status === 'approved' ? 'info' : 'warning',
        });
      }
    }

    res.json(request);
  } else {
    res.status(404);
    throw new Error('Request not found');
  }
});

// @desc    Get all requests for family
// @route   GET /api/admin/requests
// @access  Private/Admin
const getFamilyRequests = asyncHandler(async (req, res) => {
  const requests = await Request.find({ 
    toFamily: req.user.familyId,
    status: 'pending' 
  }).populate('fromUser', 'name email role');

  res.json(requests);
});

export { handleRequest, getFamilyRequests };

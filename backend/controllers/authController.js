import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import Family from '../models/Family.js';
import generateToken from '../utils/generateToken.js';

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (user && (await user.matchPassword(password))) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      familyId: user.familyId,
      token: generateToken(user._id),
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, familyName } = req.body;

  const userExists = await User.findOne({ email });

  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }

  const user = await User.create({
    name,
    email,
    password,
    role: role || 'member',
  });

  if (user) {
    let familyId = null;
    
    // If admin, create a new family
    if (user.role === 'admin') {
      const family = await Family.create({
        name: familyName || `${user.name}'s Family`,
        admin: user._id,
        members: [user._id],
        inviteCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
      });
      user.familyId = family._id;
      await user.save();
      familyId = family._id;
    }

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      familyId: user.familyId,
      token: generateToken(user._id),
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      familyId: user.familyId,
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

export { loginUser, registerUser, getUserProfile };

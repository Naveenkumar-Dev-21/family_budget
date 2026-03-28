const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
const connectDB = async () => {
  try {
    await mongoose.connect('mongodb+srv://mohantwo3:Mohan%402006@cluster0.fqso2et.mongodb.net/family-budget-system');
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// User Schema
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcryptjs.genSalt(10);
  this.password = await bcryptjs.hash(this.password, salt);
});

// Compare password method
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcryptjs.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);

// Transaction Schema
const transactionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['income', 'expense'],
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
}, {
  timestamps: true
});

const Transaction = mongoose.model('Transaction', transactionSchema);

// Budget Schema
const budgetSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  budgetAmount: {
    type: Number,
    required: true,
  },
  month: {
    type: String,
    required: true, // Format: "YYYY-MM"
  },
}, {
  timestamps: true
});

const Budget = mongoose.model('Budget', budgetSchema);

// Category Schema
const categorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['income', 'expense'],
    required: true,
  },
  icon: {
    type: String,
    default: 'FiDollarSign',
  },
  color: {
    type: String,
    default: '#3B82F6',
  },
}, {
  timestamps: true
});

const Category = mongoose.model('Category', categorySchema);

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '30d' });
};

// Auth middleware
const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = await User.findById(decoded.userId).select('-password');
      next();
    } catch (error) {
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
});

// Auth Routes

// Register user
app.post('/api/auth/register', asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  console.log('🔍 Registration attempt for email:', email);

  // Check if user exists
  const userExists = await User.findOne({ email });
  console.log('🔍 User exists check result:', userExists ? 'YES - User found' : 'NO - New user');
  
  if (userExists) {
    console.log('❌ Registration failed: User already exists');
    return res.status(400).json({ message: 'User already exists' });
  }

  console.log('✅ Creating new user...');
  // Create user
  const user = await User.create({
    name,
    email,
    password,
  });

  if (user) {
    console.log('✅ User created successfully:', {
      id: user._id,
      name: user.name,
      email: user.email
    });
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
    });
  } else {
    console.log('❌ Failed to create user');
    res.status(400).json({ message: 'Invalid user data' });
  }
}));

// Login user
app.post('/api/auth/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  console.log('🔍 Login attempt for email:', email);

  // Check for user email
  const user = await User.findOne({ email });
  console.log('🔍 User found for login:', user ? 'YES' : 'NO');

  if (user && (await user.matchPassword(password))) {
    console.log('✅ Login successful for user:', user.email);
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
    });
  } else {
    console.log('❌ Login failed: Invalid credentials');
    res.status(401).json({ message: 'Invalid email or password' });
  }
}));

// Get user profile
app.get('/api/auth/profile', protect, asyncHandler(async (req, res) => {
  res.json({
    _id: req.user._id,
    name: req.user.name,
    email: req.user.email,
  });
}));

// Update user profile
app.put('/api/auth/profile', protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    
    if (req.body.password) {
      user.password = req.body.password;
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      token: generateToken(updatedUser._id),
    });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
}));

// Transaction Routes

// Get all transactions for user
app.get('/api/transactions', protect, asyncHandler(async (req, res) => {
  console.log('🔍 Fetching transactions for user:', req.user.email);
  const transactions = await Transaction.find({ userId: req.user._id }).sort({ date: -1 });
  console.log('📊 Found', transactions.length, 'transactions for user');
  res.json(transactions);
}));

// Create transaction
app.post('/api/transactions', protect, asyncHandler(async (req, res) => {
  const { amount, category, type, description, date } = req.body;

  console.log('💰 Creating transaction for user:', req.user.email);
  const transaction = await Transaction.create({
    userId: req.user._id,
    amount,
    category,
    type,
    description,
    date,
  });

  console.log('✅ Transaction created:', transaction._id);
  res.status(201).json(transaction);
}));

// Update transaction
app.put('/api/transactions/:id', protect, asyncHandler(async (req, res) => {
  const transaction = await Transaction.findById(req.params.id);

  if (transaction && transaction.userId.toString() === req.user._id.toString()) {
    const updatedTransaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updatedTransaction);
  } else {
    res.status(404).json({ message: 'Transaction not found' });
  }
}));

// Delete transaction
app.delete('/api/transactions/:id', protect, asyncHandler(async (req, res) => {
  const transaction = await Transaction.findById(req.params.id);

  if (transaction && transaction.userId.toString() === req.user._id.toString()) {
    await Transaction.findByIdAndDelete(req.params.id);
    res.json({ message: 'Transaction removed' });
  } else {
    res.status(404).json({ message: 'Transaction not found' });
  }
}));

// Budget Routes

// Get all budgets for user
app.get('/api/budgets', protect, asyncHandler(async (req, res) => {
  const budgets = await Budget.find({ userId: req.user._id });
  res.json(budgets);
}));

// Create or update budget
app.post('/api/budgets', protect, asyncHandler(async (req, res) => {
  const { category, budgetAmount, month } = req.body;

  // Check if budget already exists for this category and month
  let budget = await Budget.findOne({
    userId: req.user._id,
    category,
    month,
  });

  if (budget) {
    // Update existing budget
    budget.budgetAmount = budgetAmount;
    const updatedBudget = await budget.save();
    res.json(updatedBudget);
  } else {
    // Create new budget
    budget = await Budget.create({
      userId: req.user._id,
      category,
      budgetAmount,
      month,
    });
    res.status(201).json(budget);
  }
}));

// Category Routes

// Get all categories for user
app.get('/api/categories', protect, asyncHandler(async (req, res) => {
  const categories = await Category.find({ userId: req.user._id });
  res.json(categories);
}));

// Create category
app.post('/api/categories', protect, asyncHandler(async (req, res) => {
  const { name, type, icon, color } = req.body;

  const category = await Category.create({
    userId: req.user._id,
    name,
    type,
    icon,
    color,
  });

  res.status(201).json(category);
}));

// Update category
app.put('/api/categories/:id', protect, asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (category && category.userId.toString() === req.user._id.toString()) {
    const updatedCategory = await Category.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updatedCategory);
  } else {
    res.status(404).json({ message: 'Category not found' });
  }
}));

// Delete category
app.delete('/api/categories/:id', protect, asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (category && category.userId.toString() === req.user._id.toString()) {
    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: 'Category removed' });
  } else {
    res.status(404).json({ message: 'Category not found' });
  }
}));

// Error handling middleware
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({
    message: error.message || 'Server Error',
    stack: process.env.NODE_ENV === 'production' ? null : error.stack,
  });
});

// Connect to database and start server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});

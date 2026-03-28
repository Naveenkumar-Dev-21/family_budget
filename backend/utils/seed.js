import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Family from '../models/Family.js';
import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';
import Loan from '../models/Loan.js';

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27018/family-budget-system');
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany();
    await Family.deleteMany();
    await Transaction.deleteMany();
    await Budget.deleteMany();
    await Loan.deleteMany();

    const salt = await bcrypt.genSalt(10);
    const password = await bcrypt.hash('password123', salt);

    // Create Admin
    const admin = await User.create({
      name: 'Mohan Raja',
      email: 'admin@family.com',
      password: 'password123', // Will be hashed by pre-save hook
      role: 'admin',
    });

    // Create Family
    const family = await Family.create({
      name: 'Raja Family',
      admin: admin._id,
      members: [admin._id],
      inviteCode: 'RAJA2026',
    });

    admin.familyId = family._id;
    await admin.save();

    // Create Member
    const member = await User.create({
      name: 'Anitha Raja',
      email: 'member@family.com',
      password: 'password123',
      role: 'member',
      familyId: family._id,
    });
    family.members.push(member._id);

    // Create Child
    const child = await User.create({
      name: 'Kavin Raja',
      email: 'child@family.com',
      password: 'password123',
      role: 'child',
      familyId: family._id,
    });
    family.members.push(child._id);
    await family.save();

    // Create Budgets
    const categories = ['Food', 'Rent', 'Travel', 'Education', 'Medical', 'Salary', 'Investment', 'EMI', 'Others'];
    await Budget.create([
      { family: family._id, category: 'Food', limit: 8000, month: 3, year: 2026 },
      { family: family._id, category: 'Travel', limit: 3000, month: 3, year: 2026 },
      { family: family._id, category: 'Education', limit: 5000, month: 3, year: 2026 },
    ]);

    // Create Transactions
    await Transaction.create([
      { user: admin._id, family: family._id, type: 'income', amount: 85000, category: 'Salary', description: 'Monthly Salary' },
      { user: admin._id, family: family._id, type: 'expense', amount: 15000, category: 'Rent', description: 'House Rent' },
      { user: member._id, family: family._id, type: 'expense', amount: 2500, category: 'Food', description: 'Supermarket Groceries' },
      { user: member._id, family: family._id, type: 'expense', amount: 1200, category: 'Travel', description: 'Petrol Refill' },
    ]);

    // Create a pending transaction for child
    const childExpense = await Transaction.create({
      user: child._id,
      family: family._id,
      type: 'expense',
      amount: 6500,
      category: 'Others',
      description: 'Lego Set Exclusive',
      isApproved: false,
      approvalStatus: 'pending',
    });

    // Create Loan
    const principal = 500000;
    const interestRate = 10;
    const tenure = 60;
    const monthlyRate = (interestRate / 100) / 12;
    const emiAmount = Math.round((principal * monthlyRate * Math.pow(1 + monthlyRate, tenure)) / (Math.pow(1 + monthlyRate, tenure) - 1));

    await Loan.create({
      family: family._id,
      title: 'Car Loan',
      principal,
      interestRate,
      tenure,
      startDate: new Date('2025-01-01'),
      emiAmount,
      remainingBalance: principal - (emiAmount * 14), // Some paid
      payments: Array.from({ length: tenure }, (_, i) => {
        const date = new Date('2025-01-01');
        date.setMonth(date.getMonth() + i);
        return {
          month: date.getMonth() + 1,
          year: date.getFullYear(),
          amount: emiAmount,
          status: i < 14 ? 'paid' : 'pending',
          paidDate: i < 14 ? date : null,
        };
      })
    });

    console.log('✅ Sample data seeded successfully!');
    process.exit();
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

seedData();

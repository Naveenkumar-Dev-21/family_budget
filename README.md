# Family Budget Management System

A multi-user family finance application built with React, Node.js, and MongoDB.

## Features
- **RBAC**: Admin (Head), Member (Adult), Child (Restricted).
- **Expense Tracking**: Smart categorization and approval workflow for expenses > ₹5000.
- **Budgeting**: Monthly category-wise budget limits with alerts.
- **Loan/EMI**: Advanced loan tracking with interest calculations.
- **Bank Integration**: CSV statement parsing with auto-categorization.
- **Dashboard**: Modern UI with interactive charts.

## Prerequisites
- Node.js (v16+)
- MongoDB (Running locally on `mongodb://localhost:27017/family-budget-system`)

## Installation & Setup

1. **Install Dependencies**:
   ```bash
   npm install
   npm install --prefix frontend
   ```

2. **Configure Environment**:
   Check the `.env` file in the root directory.

3. **Seed Sample Data**:
   ```bash
   npm run seed
   ```

4. **Start the Application**:
   ```bash
   npm run dev
   ```
   The backend will run on port **5000** and the frontend on port **3000**.

## Default Accounts
- **Admin**: `admin@family.com` / `password123`
- **Member**: `member@family.com` / `password123`
- **Child**: `child@family.com` / `password123`

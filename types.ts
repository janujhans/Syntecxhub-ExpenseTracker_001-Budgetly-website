
export type Category = 'Grocery' | 'Commute' | 'Rent/EMI' | 'Dining' | 'Utilities' | 'Wellness' | 'Shopping' | 'Other';

export type InvestmentType = 'Stocks' | 'Mutual Funds' | 'Gold' | 'Fixed Deposit' | 'Real Estate' | 'Crypto' | 'Other';

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: Category;
  date: string;
}

export interface ExpenseFormData {
  description: string;
  amount: string;
  category: Category;
  date: string;
}

export interface CategoryStats {
  name: Category;
  value: number;
}

export interface Budget {
  category: Category;
  limit: number;
}

export interface Investment {
  id: string;
  name: string;
  ticker?: string;
  type: InvestmentType;
  investedAmount: number;
  currentValue: number;
  date: string;
}

export interface InvestmentFormData {
  name: string;
  ticker: string;
  type: InvestmentType;
  investedAmount: string;
  currentValue: string;
  date: string;
}

// Added Reminder and ReminderFormData to fix build error in ReminderForm.tsx
export interface Reminder {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
}

export interface ReminderFormData {
  name: string;
  amount: string;
  dueDate: string;
}

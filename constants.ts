
import { Category, InvestmentType } from './types';

export const CATEGORIES: Category[] = [
  'Grocery',
  'Commute',
  'Rent/EMI',
  'Dining',
  'Utilities',
  'Wellness',
  'Shopping',
  'Other'
];

export const INVESTMENT_TYPES: InvestmentType[] = [
  'Stocks',
  'Mutual Funds',
  'Gold',
  'Fixed Deposit',
  'Real Estate',
  'Crypto',
  'Other'
];

export const MOCK_INITIAL_DATA = [
  // May 2024 (Current)
  { id: '1', description: 'BigBasket Grocery', amount: 2450.00, category: 'Grocery' as Category, date: '2024-05-10' },
  { id: '2', description: 'Metro Card', amount: 500.00, category: 'Commute' as Category, date: '2024-05-12' },
  { id: '3', description: 'Swiggy Dinner', amount: 840.50, category: 'Dining' as Category, date: '2024-05-05' },
  
  // April 2024 (Previous)
  { id: '4', description: 'HDFC Home Loan EMI', amount: 32000.00, category: 'Rent/EMI' as Category, date: '2024-04-01' },
  { id: '5', description: 'Amazon Shopping', amount: 4500.00, category: 'Shopping' as Category, date: '2024-04-15' },
  { id: '6', description: 'Airtel Broadband', amount: 1179.00, category: 'Utilities' as Category, date: '2024-04-08' },
  { id: '7', description: 'Cult.fit', amount: 1500.00, category: 'Wellness' as Category, date: '2024-04-07' },

  // March 2024
  { id: '8', description: 'Grocery Stockup', amount: 5200.00, category: 'Grocery' as Category, date: '2024-03-10' },
  { id: '9', description: 'Fuel Axis Bank', amount: 3000.00, category: 'Commute' as Category, date: '2024-03-20' },
  { id: '10', description: 'Electricity Bill', amount: 2100.00, category: 'Utilities' as Category, date: '2024-03-05' }
];

export const MOCK_INVESTMENT_DATA = [
  { id: 'i1', name: 'Reliance Industries', ticker: 'RELIANCE', type: 'Stocks' as InvestmentType, investedAmount: 50000, currentValue: 62000, date: '2023-10-15' },
  { id: 'i2', name: 'HDFC Index Fund', ticker: 'HDFCNIFTY', type: 'Mutual Funds' as InvestmentType, investedAmount: 100000, currentValue: 115000, date: '2023-05-20' },
  { id: 'i3', name: 'Sovereign Gold Bond', ticker: 'SGBAUG24', type: 'Gold' as InvestmentType, investedAmount: 25000, currentValue: 28500, date: '2024-01-10' }
];

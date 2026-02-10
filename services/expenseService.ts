
import { Expense, Budget, Investment, Reminder } from '../types';
import { MOCK_INITIAL_DATA, MOCK_INVESTMENT_DATA } from '../constants';

const STORAGE_KEY = 'budgetly_expenses';
const BUDGET_KEY = 'budgetly_budgets';
const INVESTMENT_KEY = 'budgetly_investments';
const REMINDERS_KEY = 'budgetly_reminders';
const SETTINGS_KEY = 'budgetly_settings';

export interface UserSettings {
  name: string;
  avatarUrl: string;
}

export const expenseService = {
  fetchExpenses: async (): Promise<Expense[]> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_INITIAL_DATA));
    return MOCK_INITIAL_DATA;
  },

  saveExpenses: async (expenses: Expense[]): Promise<void> => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  },

  fetchBudgets: async (): Promise<Budget[]> => {
    const stored = localStorage.getItem(BUDGET_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    const defaultBudgets: Budget[] = [
      { category: 'Grocery', limit: 8000 },
      { category: 'Dining', limit: 5000 },
      { category: 'Shopping', limit: 10000 },
      { category: 'Commute', limit: 3000 }
    ];
    return defaultBudgets;
  },

  saveBudgets: async (budgets: Budget[]): Promise<void> => {
    localStorage.setItem(BUDGET_KEY, JSON.stringify(budgets));
  },

  fetchInvestments: async (): Promise<Investment[]> => {
    const stored = localStorage.getItem(INVESTMENT_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    localStorage.setItem(INVESTMENT_KEY, JSON.stringify(MOCK_INVESTMENT_DATA));
    return MOCK_INVESTMENT_DATA;
  },

  saveInvestments: async (investments: Investment[]): Promise<void> => {
    localStorage.setItem(INVESTMENT_KEY, JSON.stringify(investments));
  },

  fetchReminders: async (): Promise<Reminder[]> => {
    const stored = localStorage.getItem(REMINDERS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    const defaultReminders: Reminder[] = [
      { id: 'r1', name: 'Netflix Subscription', amount: 499, dueDate: new Date(new Date().setDate(new Date().getDate() + 5)).toISOString().split('T')[0] },
      { id: 'r2', name: 'Electricity Bill', amount: 2450, dueDate: new Date(new Date().setDate(new Date().getDate() + 12)).toISOString().split('T')[0] }
    ];
    localStorage.setItem(REMINDERS_KEY, JSON.stringify(defaultReminders));
    return defaultReminders;
  },

  saveReminders: async (reminders: Reminder[]): Promise<void> => {
    localStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
  },

  fetchSettings: async (): Promise<UserSettings> => {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    const defaultSettings: UserSettings = {
      name: 'Jhansi',
      avatarUrl: 'https://i.pravatar.cc/150?u=nick'
    };
    return defaultSettings;
  },

  saveSettings: async (settings: UserSettings): Promise<void> => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }
};

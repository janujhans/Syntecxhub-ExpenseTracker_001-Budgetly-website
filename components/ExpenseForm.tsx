
import React, { useState, useRef } from 'react';
import { CATEGORIES } from '../constants';
import { Category, ExpenseFormData } from '../types';

interface ExpenseFormProps {
  onAddExpense: (data: ExpenseFormData) => void;
  isSubmitting: boolean;
}

const ExpenseForm: React.FC<ExpenseFormProps> = ({ onAddExpense, isSubmitting }) => {
  const initialFormState: ExpenseFormData = {
    description: '',
    amount: '',
    category: 'Grocery',
    date: new Date().toISOString().split('T')[0]
  };

  const [formData, setFormData] = useState<ExpenseFormData>(initialFormState);
  const descriptionInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.description || !formData.amount || !formData.date) return;
    onAddExpense(formData);
    setFormData(initialFormState);
    descriptionInputRef.current?.focus();
  };

  const inputClass = "w-full bg-slate-50 dark:bg-white/5 px-4 py-3 rounded-xl border border-pink-100 dark:border-white/10 focus:ring-2 focus:ring-pink-500 outline-none transition-all text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600";

  return (
    <div className="bg-white dark:bg-brand-card p-8 rounded-3xl shadow-2xl border border-pink-100 dark:border-white/5 transition-colors">
      <h3 className="text-xl font-bold mb-6 text-slate-900 dark:text-white tracking-tight">Track New Expense</h3>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-bold text-pink-500 dark:text-pink-400 uppercase tracking-widest mb-2">Details</label>
          <input
            ref={descriptionInputRef}
            type="text"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="e.g. Swiggy Order"
            className={inputClass}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-pink-500 dark:text-pink-400 uppercase tracking-widest mb-2">Amount (₹)</label>
            <input
              type="number"
              step="0.01"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="0.00"
              className={inputClass}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-pink-500 dark:text-pink-400 uppercase tracking-widest mb-2">Date</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-pink-500 dark:text-pink-400 uppercase tracking-widest mb-2">Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className={inputClass}
          >
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat} className="bg-white dark:bg-brand-card">{cat}</option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full gradient-purple text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-xl shadow-pink-500/20 disabled:opacity-50 mt-4 active:scale-95"
        >
          {isSubmitting ? 'Recording...' : 'Add Transaction'}
        </button>
      </form>
    </div>
  );
};

export default React.memo(ExpenseForm);

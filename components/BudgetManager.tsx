
import React, { useState } from 'react';
import { Target, Save, Plus, Trash2 } from 'lucide-react';
import { Budget, Category } from '../types';
import { CATEGORIES } from '../constants';

interface BudgetManagerProps {
  initialBudgets: Budget[];
  onSave: (budgets: Budget[]) => void;
}

const BudgetManager: React.FC<BudgetManagerProps> = ({ initialBudgets, onSave }) => {
  const [budgets, setBudgets] = useState<Budget[]>(initialBudgets);

  const handleUpdateLimit = (index: number, limit: string) => {
    const newBudgets = [...budgets];
    newBudgets[index].limit = parseFloat(limit) || 0;
    setBudgets(newBudgets);
  };

  const handleRemoveBudget = (index: number) => {
    setBudgets(budgets.filter((_, i) => i !== index));
  };

  const handleAddBudget = () => {
    // Find first category not already budgeted
    const existing = budgets.map(b => b.category);
    const available = CATEGORIES.find(c => !existing.includes(c));
    if (available) {
      setBudgets([...budgets, { category: available, limit: 1000 }]);
    }
  };

  const handleCategoryChange = (index: number, category: Category) => {
    const newBudgets = [...budgets];
    newBudgets[index].category = category;
    setBudgets(newBudgets);
  };

  return (
    <div className="bg-white dark:bg-brand-card p-8 rounded-3xl shadow-2xl border border-pink-100 dark:border-white/5 transition-colors">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-pink-500/10 rounded-2xl">
          <Target className="text-pink-500" size={24} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Financial Targets</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Set monthly limits for each category</p>
        </div>
      </div>

      <div className="space-y-4 mb-8 max-h-[40vh] overflow-y-auto pr-2">
        {budgets.map((budget, index) => (
          <div key={index} className="flex gap-3 items-end group">
            <div className="flex-1 space-y-2">
              <label className="text-[10px] font-bold text-pink-500 dark:text-pink-400 uppercase tracking-widest">Category</label>
              <select
                value={budget.category}
                onChange={(e) => handleCategoryChange(index, e.target.value as Category)}
                className="w-full bg-slate-50 dark:bg-white/5 px-4 py-3 rounded-xl border border-pink-100 dark:border-white/10 outline-none text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-pink-500 transition-all"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat} className="bg-white dark:bg-brand-card">{cat}</option>
                ))}
              </select>
            </div>
            <div className="flex-1 space-y-2">
              <label className="text-[10px] font-bold text-pink-500 dark:text-pink-400 uppercase tracking-widest">Limit (₹)</label>
              <input
                type="number"
                value={budget.limit}
                onChange={(e) => handleUpdateLimit(index, e.target.value)}
                placeholder="0"
                className="w-full bg-slate-50 dark:bg-white/5 px-4 py-3 rounded-xl border border-pink-100 dark:border-white/10 outline-none text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-pink-500 transition-all"
              />
            </div>
            <button 
              onClick={() => handleRemoveBudget(index)}
              className="p-3 mb-1 text-slate-300 hover:text-rose-500 transition-colors"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
        {budgets.length < CATEGORIES.length && (
          <button 
            onClick={handleAddBudget}
            className="w-full py-3 rounded-xl border border-dashed border-pink-200 dark:border-white/10 flex items-center justify-center gap-2 text-xs font-bold text-slate-400 hover:border-pink-500 hover:text-pink-500 transition-all"
          >
            <Plus size={14} /> ADD ANOTHER CATEGORY
          </button>
        )}
      </div>

      <button
        onClick={() => onSave(budgets)}
        className="w-full gradient-purple text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-xl shadow-pink-500/20 active:scale-95 flex items-center justify-center gap-3"
      >
        <Save size={18} />
        SAVE FINANCIAL TARGETS
      </button>
    </div>
  );
};

export default BudgetManager;

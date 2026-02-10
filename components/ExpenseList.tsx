
import React, { useState, useMemo } from 'react';
import { Expense } from '../types';
import { ArrowUp, ArrowDown, ArrowUpDown } from 'lucide-react';

const CategoryIcon = ({ category }: { category: string }) => {
  const base = "p-3 rounded-xl mr-4 flex items-center justify-center w-12 h-12 ";
  switch (category) {
    case 'Grocery': return <div className={base + "bg-pink-500/10 text-pink-600 border border-pink-500/20"}>🛒</div>;
    case 'Commute': return <div className={base + "bg-rose-500/10 text-rose-600 border border-rose-500/20"}>🚆</div>;
    case 'Rent/EMI': return <div className={base + "bg-fuchsia-500/10 text-fuchsia-600 border border-fuchsia-500/20"}>🏢</div>;
    case 'Dining': return <div className={base + "bg-pink-400/10 text-pink-500 border border-pink-400/20"}>🍛</div>;
    case 'Utilities': return <div className={base + "bg-rose-400/10 text-rose-500 border border-rose-400/20"}>⚡</div>;
    case 'Wellness': return <div className={base + "bg-pink-600/10 text-pink-700 border border-pink-600/20"}>🧘</div>;
    case 'Shopping': return <div className={base + "bg-rose-600/10 text-rose-700 border border-rose-600/20"}>🛍️</div>;
    default: return <div className={base + "bg-slate-500/10 text-slate-600 dark:text-slate-500 border border-slate-500/20"}>📦</div>;
  }
};

const BANK_NAMES = ['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank', 'Paytm Wallet'];

interface ExpenseListProps {
  expenses: Expense[];
  onDelete: (id: string) => void;
}

type SortKey = 'description' | 'date' | 'amount';
type SortDirection = 'asc' | 'desc';

const ExpenseList: React.FC<ExpenseListProps> = ({ expenses, onDelete }) => {
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortDirection } | null>({
    key: 'date',
    direction: 'desc'
  });

  const handleSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedExpenses = useMemo(() => {
    if (!sortConfig) return expenses;

    return [...expenses].sort((a, b) => {
      const { key, direction } = sortConfig;
      let valA: any = a[key];
      let valB: any = b[key];

      if (key === 'date') {
        valA = new Date(valA).getTime();
        valB = new Date(valB).getTime();
      }

      if (valA < valB) return direction === 'asc' ? -1 : 1;
      if (valA > valB) return direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [expenses, sortConfig]);

  const SortIndicator = ({ column }: { column: SortKey }) => {
    if (sortConfig?.key !== column) return <ArrowUpDown size={12} className="ml-1 opacity-20" />;
    return sortConfig.direction === 'asc' 
      ? <ArrowUp size={12} className="ml-1 text-pink-500" /> 
      : <ArrowDown size={12} className="ml-1 text-pink-500" />;
  };

  if (expenses.length === 0) {
    return (
      <div className="p-20 text-center opacity-40 text-pink-600 dark:text-pink-400">
        <p>Your passbook is currently empty.</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <table className="w-full text-left">
        <thead className="bg-pink-50 dark:bg-white/5 text-pink-500 dark:text-pink-500 uppercase text-[10px] tracking-[0.2em] font-bold">
          <tr>
            <th className="px-6 py-4">
              <button onClick={() => handleSort('description')} className="flex items-center hover:text-pink-600 transition-colors uppercase">
                Details <SortIndicator column="description" />
              </button>
            </th>
            <th className="px-6 py-4 hidden md:table-cell">Institution</th>
            <th className="px-6 py-4">
              <button onClick={() => handleSort('date')} className="flex items-center hover:text-pink-600 transition-colors uppercase">
                Date <SortIndicator column="date" />
              </button>
            </th>
            <th className="px-6 py-4 text-right">
              <button onClick={() => handleSort('amount')} className="flex items-center justify-end hover:text-pink-600 transition-colors uppercase w-full">
                Amount <SortIndicator column="amount" />
              </button>
            </th>
            <th className="px-6 py-4 w-10"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-pink-100 dark:divide-white/5">
          {sortedExpenses.map((expense, idx) => (
            <tr key={expense.id} className="hover:bg-pink-50/50 dark:hover:bg-white/5 transition-colors group">
              <td className="px-6 py-5">
                <div className="flex items-center">
                  <CategoryIcon category={expense.category} />
                  <div>
                    <span className="block font-semibold text-slate-800 dark:text-slate-100 truncate max-w-[120px] md:max-w-none">{expense.description}</span>
                    <span className="text-[10px] text-pink-400 dark:text-pink-500 font-bold uppercase tracking-widest">#{expense.category}</span>
                  </div>
                </div>
              </td>
              <td className="px-6 py-5 text-sm font-medium text-slate-500 dark:text-slate-400 hidden md:table-cell">
                {BANK_NAMES[idx % BANK_NAMES.length]}
              </td>
              <td className="px-6 py-5 text-sm text-pink-400 dark:text-pink-500 font-medium whitespace-nowrap">
                {new Date(expense.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
              </td>
              <td className="px-6 py-5 text-right font-bold text-slate-900 dark:text-white">
                -₹{expense.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </td>
              <td className="px-6 py-5 text-right opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => onDelete(expense.id)}
                  className="text-pink-300 hover:text-rose-600 transition-colors"
                  aria-label="Delete"
                >
                  🗑️
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default React.memo(ExpenseList);

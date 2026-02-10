
import React, { useState, useCallback } from 'react';
import { FileUp, Clipboard, AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { ExpenseFormData, Category } from '../types';
import { CATEGORIES } from '../constants';

interface BulkAddFormProps {
  onBulkAdd: (expenses: ExpenseFormData[]) => void;
}

const BulkAddForm: React.FC<BulkAddFormProps> = ({ onBulkAdd }) => {
  const [bulkText, setBulkText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<ExpenseFormData[]>([]);

  const parseText = useCallback((text: string) => {
    const lines = text.split('\n').filter(line => line.trim() !== '');
    const results: ExpenseFormData[] = [];
    const errors: string[] = [];

    lines.forEach((line, index) => {
      // Handles both comma and tab separation
      const parts = line.split(/[,\t]/).map(p => p.trim());
      
      if (parts.length < 2) {
        errors.push(`Line ${index + 1}: Insufficient data`);
        return;
      }

      const description = parts[0];
      const amount = parts[1];
      const categoryRaw = parts[2] || 'Other';
      const dateRaw = parts[3] || new Date().toISOString().split('T')[0];

      // Simple validation for amount
      if (isNaN(parseFloat(amount))) {
        errors.push(`Line ${index + 1}: Invalid amount "${amount}"`);
        return;
      }

      // Check if category is valid, default to Other if not
      const category: Category = CATEGORIES.includes(categoryRaw as Category) 
        ? (categoryRaw as Category) 
        : 'Other';

      results.push({
        description,
        amount,
        category,
        date: dateRaw
      });
    });

    if (errors.length > 0) {
      setError(errors.slice(0, 3).join(', ') + (errors.length > 3 ? ` and ${errors.length - 3} more...` : ''));
    } else {
      setError(null);
    }

    setPreview(results);
    return results;
  }, []);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setBulkText(val);
    parseText(val);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setBulkText(content);
      parseText(content);
    };
    reader.readAsText(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (preview.length > 0) {
      onBulkAdd(preview);
    }
  };

  return (
    <div className="bg-white dark:bg-brand-card p-8 rounded-3xl shadow-2xl border border-pink-100 dark:border-white/5 transition-colors max-h-[85vh] overflow-y-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-pink-500/10 rounded-2xl">
          <FileUp className="text-pink-500" size={24} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Bulk Import Passbook</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Upload CSV or paste transaction data</p>
        </div>
      </div>

      <div className="bg-pink-50 dark:bg-pink-500/5 border border-pink-100 dark:border-pink-500/20 rounded-2xl p-4 mb-6 flex gap-3 items-start">
        <Info size={18} className="text-pink-500 mt-0.5 shrink-0" />
        <div className="text-xs text-pink-700 dark:text-pink-300 leading-relaxed">
          <p className="font-bold mb-1">Accepted Format:</p>
          <code className="bg-white dark:bg-white/5 px-1.5 py-0.5 rounded">Description, Amount, Category, Date</code>
          <p className="mt-2 opacity-70">Example: <span className="italic">Dinner, 850, Dining, 2024-05-15</span></p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-[0.2em]">Paste Data</label>
            <div className="flex items-center gap-4">
              <label className="cursor-pointer flex items-center gap-2 text-[10px] font-bold text-pink-500 hover:text-pink-600 transition-colors">
                <FileUp size={14} />
                UPLOAD CSV
                <input type="file" accept=".csv,.txt" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          </div>
          <textarea
            value={bulkText}
            onChange={handleTextChange}
            placeholder="Swiggy, 450, Dining, 2024-05-10&#10;Petrol, 2000, Commute, 2024-05-11"
            className="w-full h-40 bg-slate-50 dark:bg-white/5 p-4 rounded-2xl border border-pink-100 dark:border-white/10 focus:ring-2 focus:ring-pink-500 outline-none transition-all text-sm font-mono text-slate-700 dark:text-slate-300 placeholder:text-slate-300 dark:placeholder:text-slate-700"
          />
        </div>

        {error && (
          <div className="flex items-center gap-2 text-red-500 bg-red-50 dark:bg-red-500/10 p-4 rounded-xl text-xs font-bold border border-red-100 dark:border-red-500/20">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        {preview.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-[0.2em]">Import Preview ({preview.length})</label>
              <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-500">
                <CheckCircle2 size={12} /> ALL VALID
              </span>
            </div>
            <div className="bg-slate-50 dark:bg-black/20 rounded-2xl border border-pink-100 dark:border-white/5 max-h-48 overflow-y-auto divide-y divide-slate-100 dark:divide-white/5">
              {preview.map((item, i) => (
                <div key={i} className="px-4 py-3 flex items-center justify-between text-xs transition-colors hover:bg-white dark:hover:bg-white/5">
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-700 dark:text-slate-300">{item.description}</span>
                    <span className="text-[10px] text-slate-400 font-medium">#{item.category} • {item.date}</span>
                  </div>
                  <span className="font-bold text-slate-900 dark:text-white">₹{parseFloat(item.amount).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={preview.length === 0}
          className="w-full gradient-purple text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-xl shadow-pink-500/20 disabled:opacity-30 disabled:shadow-none active:scale-95 flex items-center justify-center gap-3"
        >
          {preview.length > 0 ? (
            <>RECORD {preview.length} TRANSACTIONS</>
          ) : (
            <>WAITING FOR INPUT...</>
          )}
        </button>
      </form>
    </div>
  );
};

export default React.memo(BulkAddForm);

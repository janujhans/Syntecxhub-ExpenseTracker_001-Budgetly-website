
import React, { useState, useRef, useEffect } from 'react';
import { InvestmentFormData, InvestmentType } from '../types';
import { INVESTMENT_TYPES } from '../constants';
import { 
  Briefcase, 
  LineChart, 
  Users, 
  Coins, 
  Lock, 
  Home, 
  Bitcoin, 
  HelpCircle 
} from 'lucide-react';

interface InvestmentFormProps {
  onAdd: (data: InvestmentFormData) => void;
}

const TypeIcon = ({ type, size = 18, className = "" }: { type: InvestmentType, size?: number, className?: string }) => {
  const props = { size, className };
  switch (type) {
    case 'Stocks': return <LineChart {...props} />;
    case 'Mutual Funds': return <Users {...props} />;
    case 'Gold': return <Coins {...props} />;
    case 'Fixed Deposit': return <Lock {...props} />;
    case 'Real Estate': return <Home {...props} />;
    case 'Crypto': return <Bitcoin {...props} />;
    default: return <HelpCircle {...props} />;
  }
};

const InvestmentForm: React.FC<InvestmentFormProps> = ({ onAdd }) => {
  const [formData, setFormData] = useState<InvestmentFormData>({
    name: '',
    ticker: '',
    type: 'Stocks',
    investedAmount: '',
    currentValue: '',
    date: new Date().toISOString().split('T')[0]
  });

  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Focus the name field on mount
    nameInputRef.current?.focus();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.investedAmount || !formData.currentValue) return;
    onAdd(formData);
    setFormData({
      name: '',
      ticker: '',
      type: 'Stocks',
      investedAmount: '',
      currentValue: '',
      date: new Date().toISOString().split('T')[0]
    });
    // Refocus after submission
    nameInputRef.current?.focus();
  };

  const inputClass = "w-full bg-slate-50 dark:bg-white/5 px-4 py-3 rounded-xl border border-pink-100 dark:border-white/10 focus:ring-2 focus:ring-pink-500 outline-none transition-all text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600";

  return (
    <div className="bg-white dark:bg-brand-card p-8 rounded-3xl shadow-2xl border border-pink-100 dark:border-white/5 transition-colors">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-pink-500/10 rounded-2xl text-pink-500">
          <TypeIcon type={formData.type} size={24} />
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">New Asset Details</h3>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-pink-500 dark:text-pink-400 uppercase tracking-widest mb-2">Asset Name</label>
            <input
              ref={nameInputRef}
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="e.g. Reliance Industries"
              className={inputClass}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-pink-500 dark:text-pink-400 uppercase tracking-widest mb-2">Ticker Symbol (Optional)</label>
            <input
              type="text"
              value={formData.ticker}
              onChange={(e) => setFormData({...formData, ticker: e.target.value.toUpperCase()})}
              placeholder="e.g. RELIANCE"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-pink-500 dark:text-pink-400 uppercase tracking-widest mb-2">Invested (₹)</label>
            <input
              type="number"
              value={formData.investedAmount}
              onChange={(e) => setFormData({...formData, investedAmount: e.target.value})}
              placeholder="0.00"
              className={inputClass}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-pink-500 dark:text-pink-400 uppercase tracking-widest mb-2">Current Value (₹)</label>
            <input
              type="number"
              value={formData.currentValue}
              onChange={(e) => setFormData({...formData, currentValue: e.target.value})}
              placeholder="0.00"
              className={inputClass}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-pink-500 dark:text-pink-400 uppercase tracking-widest mb-2">Type</label>
            <div className="relative">
              <select
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value as InvestmentType})}
                className={inputClass}
              >
                {INVESTMENT_TYPES.map(type => (
                  <option key={type} value={type} className="bg-white dark:bg-brand-card">{type}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-pink-500 dark:text-pink-400 uppercase tracking-widest mb-2">Date</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({...formData, date: e.target.value})}
              className={inputClass}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full gradient-purple text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-xl shadow-pink-500/20 mt-4 active:scale-95"
        >
          Add to Portfolio
        </button>
      </form>
    </div>
  );
};

export default InvestmentForm;

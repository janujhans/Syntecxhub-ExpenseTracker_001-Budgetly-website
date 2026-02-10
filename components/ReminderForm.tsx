
import React, { useState } from 'react';
import { ReminderFormData } from '../types';
import { Bell, Calendar, CreditCard, Save } from 'lucide-react';

interface ReminderFormProps {
  onAdd: (data: ReminderFormData) => void;
}

const ReminderForm: React.FC<ReminderFormProps> = ({ onAdd }) => {
  const [formData, setFormData] = useState<ReminderFormData>({
    name: '',
    amount: '',
    dueDate: new Date().toISOString().split('T')[0]
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.amount || !formData.dueDate) return;
    onAdd(formData);
  };

  const inputClass = "w-full bg-slate-50 dark:bg-white/5 px-4 py-3 rounded-xl border border-pink-100 dark:border-white/10 focus:ring-2 focus:ring-pink-500 outline-none transition-all text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600";

  return (
    <div className="bg-white dark:bg-brand-card p-8 rounded-3xl shadow-2xl border border-pink-100 dark:border-white/5">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-pink-500/10 rounded-2xl text-pink-500">
          <Bell size={24} />
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Set Bill Reminder</h3>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-bold text-pink-500 dark:text-pink-400 uppercase tracking-widest mb-2">Bill Name</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><CreditCard size={18}/></span>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="e.g. Electricity, Netflix"
              className={inputClass + " pl-11"}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-pink-500 dark:text-pink-400 uppercase tracking-widest mb-2">Amount (₹)</label>
            <input
              type="number"
              value={formData.amount}
              onChange={(e) => setFormData({...formData, amount: e.target.value})}
              placeholder="0"
              className={inputClass}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-pink-500 dark:text-pink-400 uppercase tracking-widest mb-2">Due Date</label>
            <input
              type="date"
              value={formData.dueDate}
              onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
              className={inputClass}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full gradient-purple text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-xl shadow-pink-500/20 flex items-center justify-center gap-3 active:scale-95"
        >
          <Save size={18} />
          SCHEDULE BILL
        </button>
      </form>
    </div>
  );
};

export default ReminderForm;

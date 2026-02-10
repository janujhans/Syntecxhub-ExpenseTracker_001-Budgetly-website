
import React, { useState, useMemo, useCallback } from 'react';
import { Investment, InvestmentType } from '../types';
import { 
  Briefcase, 
  TrendingUp, 
  TrendingDown, 
  Trash2, 
  Calendar, 
  LineChart, 
  Users, 
  Coins, 
  Lock, 
  Home, 
  Bitcoin, 
  HelpCircle,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  Edit2,
  Check,
  X as CloseIcon,
  ChartPie
} from 'lucide-react';
import InvestmentCharts from './InvestmentCharts';

interface InvestmentSectionProps {
  investments: Investment[];
  stats: {
    totalInvested: number;
    currentValue: number;
    gain: number;
    gainPercent: number;
    allocationData: { name: string, value: number }[];
    portfolioAlerts: { id: string, name: string, gainPercent: number, type: 'gain' | 'loss' }[];
  };
  onDelete: (id: string) => void;
  onUpdateValue: (id: string, newValue: number) => void;
}

type SortKey = 'name' | 'type' | 'investedAmount' | 'currentValue' | 'date';
type SortDirection = 'asc' | 'desc';

const TypeIcon = ({ type, className = "" }: { type: InvestmentType, className?: string }) => {
  const props = { size: 18, className };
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

const InvestmentSection: React.FC<InvestmentSectionProps> = ({ investments, stats, onDelete, onUpdateValue }) => {
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortDirection } | null>({
    key: 'date',
    direction: 'desc'
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>("");

  const isGain = stats.gain >= 0;

  const handleSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedInvestments = useMemo(() => {
    if (!sortConfig) return investments;

    return [...investments].sort((a, b) => {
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
  }, [investments, sortConfig]);

  const startEditing = (inv: Investment) => {
    setEditingId(inv.id);
    setEditValue(inv.currentValue.toString());
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditValue("");
  };

  const saveEdit = (id: string) => {
    const newVal = parseFloat(editValue);
    if (!isNaN(newVal)) {
      onUpdateValue(id, newVal);
    }
    setEditingId(null);
    setEditValue("");
  };

  const SortIcon = ({ column }: { column: SortKey }) => {
    if (sortConfig?.key !== column) return <ArrowUpDown size={14} className="ml-1 opacity-20" />;
    return sortConfig.direction === 'asc' 
      ? <ArrowUp size={14} className="ml-1 text-pink-500" /> 
      : <ArrowDown size={14} className="ml-1 text-pink-500" />;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Portfolio Analysis</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Real-time wealth performance and asset distribution</p>
        </div>
      </header>

      {/* Investment Alerts Section */}
      {stats.portfolioAlerts.length > 0 && (
        <div className="space-y-2">
          {stats.portfolioAlerts.map(alert => (
            <div 
              key={alert.id} 
              className={`p-4 rounded-2xl border flex items-center gap-3 animate-in slide-in-from-top duration-300 ${
                alert.type === 'gain' 
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400' 
                  : 'bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400'
              }`}
            >
              <div className={`p-2 rounded-xl ${alert.type === 'gain' ? 'bg-emerald-500/20' : 'bg-red-500/20'}`}>
                {alert.type === 'gain' ? <TrendingUp size={18}/> : <TrendingDown size={18}/>}
              </div>
              <div>
                <p className="text-sm font-bold">
                  {alert.type === 'gain' ? 'Significant Gain Alert' : 'Significant Loss Alert'}: <span className="underline decoration-dotted">{alert.name}</span>
                </p>
                <p className="text-xs font-medium opacity-80">
                  {alert.type === 'gain' 
                    ? `Great job! Your investment is up by ${alert.gainPercent.toFixed(1)}%` 
                    : `Alert: This asset has dipped by ${Math.abs(alert.gainPercent).toFixed(1)}%`}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Portfolio Performance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-8 rounded-3xl border-l-4 border-l-pink-500">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Total Invested</p>
          <h4 className="text-3xl font-bold text-slate-900 dark:text-white">
            ₹{stats.totalInvested.toLocaleString('en-IN')}
          </h4>
        </div>
        <div className="glass-card p-8 rounded-3xl border-l-4 border-l-rose-500">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Current Value</p>
          <h4 className="text-3xl font-bold text-slate-900 dark:text-white">
            ₹{stats.currentValue.toLocaleString('en-IN')}
          </h4>
        </div>
        <div className={`glass-card p-8 rounded-3xl border-l-4 ${isGain ? 'border-l-emerald-500' : 'border-l-red-500'}`}>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Net Returns</p>
          <div className="flex items-center gap-2">
            <h4 className={`text-3xl font-bold ${isGain ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
              ₹{Math.abs(stats.gain).toLocaleString('en-IN')}
            </h4>
            <span className={`text-sm font-bold px-2 py-1 rounded-lg ${isGain ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
              {isGain ? '+' : '-'}{Math.abs(stats.gainPercent).toFixed(2)}%
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Allocation Visual */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="text-lg font-bold flex items-center gap-2 text-slate-800 dark:text-white">
            <ChartPie size={20} className="text-pink-500" /> Asset Distribution
          </h3>
          <div className="glass-card rounded-3xl p-6 flex flex-col items-center min-h-[350px]">
            <InvestmentCharts allocationData={stats.allocationData} />
          </div>
        </div>

        {/* Assets List */}
        <div className="lg:col-span-8 space-y-4">
          <h3 className="text-lg font-bold flex items-center gap-2 text-slate-800 dark:text-white">
            <Briefcase size={20} className="text-pink-500" /> Your Assets
          </h3>
          
          {investments.length === 0 ? (
            <div className="glass-card p-20 rounded-3xl text-center opacity-40">
              <p>Your portfolio is empty. Add your first investment to start tracking.</p>
            </div>
          ) : (
            <div className="glass-card rounded-3xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-pink-50 dark:bg-white/5 text-slate-500 dark:text-slate-500 uppercase text-[10px] tracking-[0.2em] font-bold">
                    <tr>
                      <th className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <button 
                            onClick={() => handleSort('name')}
                            className="flex items-center hover:text-pink-600 transition-colors"
                          >
                            Asset Name <SortIcon column="name" />
                          </button>
                        </div>
                      </th>
                      <th className="px-6 py-4">Type</th>
                      <th className="px-6 py-4 text-right">Invested</th>
                      <th className="px-6 py-4 text-right">Current</th>
                      <th className="px-6 py-4 text-right">Returns</th>
                      <th className="px-6 py-4 w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-pink-100 dark:divide-white/5">
                    {sortedInvestments.map((inv) => {
                      const gain = inv.currentValue - inv.investedAmount;
                      const isInvGain = gain >= 0;
                      const isEditing = editingId === inv.id;

                      return (
                        <tr key={inv.id} className="hover:bg-pink-50/50 dark:hover:bg-white/5 transition-colors group">
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-4">
                              <div className="p-2.5 rounded-xl bg-pink-100 dark:bg-white/5 text-pink-500 dark:text-pink-400 group-hover:bg-pink-500/10 transition-colors">
                                <TypeIcon type={inv.type} />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold text-slate-800 dark:text-slate-100">{inv.name}</span>
                                  {inv.ticker && (
                                    <span className="px-1.5 py-0.5 rounded bg-pink-100 dark:bg-pink-500/20 text-[9px] font-black text-pink-600 dark:text-pink-400 uppercase tracking-tighter">
                                      {inv.ticker}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-5">
                            <span className="text-xs font-bold bg-pink-50 dark:bg-white/5 px-2 py-1 rounded-lg text-pink-500">
                              {inv.type}
                            </span>
                          </td>
                          <td className="px-6 py-5 text-right font-medium text-slate-600 dark:text-slate-400">
                            ₹{inv.investedAmount.toLocaleString('en-IN')}
                          </td>
                          <td className="px-6 py-5 text-right font-bold text-slate-900 dark:text-white">
                            {isEditing ? (
                              <div className="flex items-center justify-end gap-2">
                                <input 
                                  autoFocus
                                  type="number" 
                                  value={editValue} 
                                  onChange={(e) => setEditValue(e.target.value)}
                                  className="w-24 bg-slate-100 dark:bg-white/10 px-2 py-1 rounded-lg outline-none ring-1 ring-pink-500 text-right"
                                />
                                <button onClick={() => saveEdit(inv.id)} className="text-emerald-500"><Check size={16}/></button>
                              </div>
                            ) : (
                              <div className="flex items-center justify-end gap-2 group/val">
                                <span>₹{inv.currentValue.toLocaleString('en-IN')}</span>
                                <button onClick={() => startEditing(inv)} className="opacity-0 group-hover/val:opacity-100 text-pink-400"><Edit2 size={12} /></button>
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-5 text-right">
                            <div className={`flex items-center justify-end gap-1 font-bold ${isInvGain ? 'text-emerald-500' : 'text-red-500'}`}>
                              ₹{Math.abs(gain).toLocaleString('en-IN')}
                            </div>
                          </td>
                          <td className="px-6 py-5 text-right opacity-0 group-hover:opacity-100">
                            <button onClick={() => onDelete(inv.id)} className="text-pink-300 hover:text-rose-600"><Trash2 size={16} /></button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InvestmentSection;

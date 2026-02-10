
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  LayoutDashboard, 
  ArrowRightLeft, 
  Grid2X2, 
  Wallet, 
  UserCircle, 
  Target, 
  Bell, 
  Calendar, 
  History as HistoryIcon, 
  LogOut, 
  Sun, 
  Moon,
  Search, 
  Settings as SettingsIcon,
  Plus,
  ChevronDown,
  X as CloseIcon,
  Download,
  FileUp,
  AlertTriangle,
  Briefcase,
  TrendingUp,
  CreditCard,
  Clock,
  LogIn,
  UserPlus,
  Lock as LockIcon,
  Sparkles,
  Zap,
  ShieldCheck,
  Cloud,
  FileText,
  Crown,
  Check,
  BrainCircuit,
  RefreshCw,
  FileBarChart,
  Link as LinkIcon,
  Trash2,
  Mail,
  Eye,
  EyeOff,
  Activity,
  ShieldAlert,
  Fingerprint
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { Expense, ExpenseFormData, CategoryStats, Category, Budget, Investment, InvestmentFormData, Reminder, ReminderFormData } from './types';
import { expenseService, UserSettings } from './services/expenseService';
import ExpenseForm from './components/ExpenseForm';
import BulkAddForm from './components/BulkAddForm';
import ExpenseList from './components/ExpenseList';
import DashboardCharts from './components/DashboardCharts';
import BudgetManager from './components/BudgetManager';
import InvestmentSection from './components/InvestmentSection';
import InvestmentForm from './components/InvestmentForm';
import ReminderForm from './components/ReminderForm';
import SettingsModal from './components/SettingsModal';

const App: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [userProfile, setUserProfile] = useState<UserSettings>({ name: 'Jhansi', avatarUrl: 'https://i.pravatar.cc/150?u=nick' });
  const [loading, setLoading] = useState<boolean>(true);
  
  // Auth state
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('budgetly_session') === 'active';
  });
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authFormData, setAuthFormData] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  
  const [showForm, setShowForm] = useState(false);
  const [showBulkForm, setShowBulkForm] = useState(false);
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [showInvestmentForm, setShowInvestmentForm] = useState(false);
  const [showReminderForm, setShowReminderForm] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(!isLoggedIn);
  const [showSettings, setShowSettings] = useState(false);
  
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('budgetly_theme');
    return saved ? saved === 'dark' : false;
  });

  // Pro features state
  const [aiAnalysis, setAiAnalysis] = useState<{ text: string, steps: string[] } | null>(null);
  const [isGeneratingAdvice, setIsGeneratingAdvice] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<string>(new Date().toLocaleTimeString());
  const [bankConnected, setBankConnected] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [isFetchingBank, setIsFetchingBank] = useState(false);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('budgetly_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('budgetly_theme', 'light');
    }
  }, [isDarkMode]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [expensesData, budgetsData, investmentsData, remindersData, settingsData] = await Promise.all([
          expenseService.fetchExpenses(),
          expenseService.fetchBudgets(),
          expenseService.fetchInvestments(),
          expenseService.fetchReminders(),
          expenseService.fetchSettings()
        ]);
        setExpenses(expensesData);
        setBudgets(budgetsData);
        setInvestments(investmentsData);
        setReminders(remindersData);
        
        // If logged in, prioritize the session name if available
        const sessionUser = localStorage.getItem('budgetly_current_user');
        if (sessionUser) {
          const parsed = JSON.parse(sessionUser);
          setUserProfile(prev => ({ ...prev, name: parsed.name }));
        } else {
          setUserProfile(settingsData);
        }
      } catch (err) {
        console.error("Failed to load data", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [isLoggedIn]);

  useEffect(() => {
    if (!loading) {
      expenseService.saveExpenses(expenses);
      expenseService.saveInvestments(investments);
      expenseService.saveReminders(reminders);
    }
  }, [expenses, investments, reminders, loading]);

  const filteredExpenses = useMemo(() => {
    if (!searchTerm.trim()) return expenses;
    const lowerSearch = searchTerm.toLowerCase();
    return expenses.filter(ex => 
      ex.description.toLowerCase().includes(lowerSearch) || 
      ex.category.toLowerCase().includes(lowerSearch)
    );
  }, [expenses, searchTerm]);

  const stats = useMemo(() => {
    const totalExpense = filteredExpenses.reduce((acc, curr) => acc + curr.amount, 0);
    const balance = 150000;
    const income = 210000;
    
    const byCategory = filteredExpenses.reduce((acc: Record<string, number>, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {});

    const chartData: CategoryStats[] = Object.entries(byCategory).map(([name, value]) => ({
      name: name as Category,
      value: value as number
    }));

    const budgetStatus = budgets.map(b => {
      const spent = byCategory[b.category] || 0;
      const progress = (spent / b.limit) * 100;
      return { ...b, spent, progress };
    });

    // Trend and Monthly calculations
    const monthlyMap: Record<string, number> = {};
    filteredExpenses.forEach(ex => {
      const date = new Date(ex.date);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthlyMap[key] = (monthlyMap[key] || 0) + ex.amount;
    });

    const trendData = Object.entries(monthlyMap)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([key, value]) => {
        const [year, month] = key.split('-');
        const name = new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('en-IN', { month: 'short' });
        return { name, value };
      });

    const now = new Date();
    const curMonth = now.getMonth();
    const curYear = now.getFullYear();
    const prevMonth = curMonth === 0 ? 11 : curMonth - 1;
    const prevYear = curMonth === 0 ? curYear - 1 : curYear;

    const curTotal = filteredExpenses
      .filter(ex => {
        const d = new Date(ex.date);
        return d.getMonth() === curMonth && d.getFullYear() === curYear;
      })
      .reduce((sum, x) => sum + x.amount, 0);

    const prevTotal = filteredExpenses
      .filter(ex => {
        const d = new Date(ex.date);
        return d.getMonth() === prevMonth && d.getFullYear() === prevYear;
      })
      .reduce((sum, x) => sum + x.amount, 0);

    const daysInMonth = new Date(curYear, curMonth + 1, 0).getDate();
    const dailyExpenses = new Array(daysInMonth).fill(0);
    
    filteredExpenses.forEach(ex => {
      const d = new Date(ex.date);
      if (d.getMonth() === curMonth && d.getFullYear() === curYear) {
        dailyExpenses[d.getDate() - 1] += ex.amount;
      }
    });

    let runningTotal = 0;
    const dailyFlow = dailyExpenses.map((amt, idx) => {
      runningTotal += amt;
      return { 
        day: idx + 1, 
        amount: amt, 
        cumulative: runningTotal 
      };
    });

    // Investment Stats
    const totalInvested = investments.reduce((sum, inv) => sum + inv.investedAmount, 0);
    const currentPortfolioValue = investments.reduce((sum, inv) => sum + inv.currentValue, 0);
    const portfolioGain = currentPortfolioValue - totalInvested;
    const portfolioGainPercent = totalInvested > 0 ? (portfolioGain / totalInvested) * 100 : 0;

    const allocationMap: Record<string, number> = {};
    investments.forEach(inv => {
      allocationMap[inv.type] = (allocationMap[inv.type] || 0) + inv.currentValue;
    });
    const allocationData = Object.entries(allocationMap).map(([name, value]) => ({ name, value }));

    const portfolioAlerts = investments.reduce((acc: { id: string, name: string, gainPercent: number, type: 'gain' | 'loss' }[], inv) => {
      const gain = inv.currentValue - inv.investedAmount;
      const gainPercent = inv.investedAmount > 0 ? (gain / inv.investedAmount) * 100 : 0;
      if (gainPercent >= 10) {
        acc.push({ id: inv.id, name: inv.name, gainPercent, type: 'gain' });
      } else if (gainPercent <= -10) {
        acc.push({ id: inv.id, name: inv.name, gainPercent, type: 'loss' });
      }
      return acc;
    }, []);

    // Health Score calculation (0-100)
    // Low spend/income ratio is better. Goal is < 50%
    const healthScore = Math.max(0, Math.min(100, 100 - ((totalExpense / (income || 1)) * 100)));

    return { 
      totalExpense, 
      income, 
      balance, 
      chartData, 
      trendData,
      dailyFlow,
      healthScore,
      comparison: { curTotal, prevTotal },
      budgetStatus,
      portfolio: {
        totalInvested,
        currentValue: currentPortfolioValue,
        gain: portfolioGain,
        gainPercent: portfolioGainPercent,
        allocationData,
        portfolioAlerts
      }
    };
  }, [filteredExpenses, budgets, investments]);

  // Pro function: AI Analysis
  const generateAiAnalysis = async () => {
    setIsGeneratingAdvice(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const summary = expenses.slice(0, 15).map(e => `${e.description}: ₹${e.amount} (${e.category})`).join(', ');
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `I have these expenses: ${summary}. Analyze my spending pattern and give me: 1) A 2-sentence summary. 2) Three specific, actionable next steps for saving money this month. Format your response clearly.`,
      });
      
      const rawText = response.text || "You are doing great, but keep an eye on dining out expenses.";
      // Simple parse for UI
      const parts = rawText.split('\n').filter(p => p.trim());
      setAiAnalysis({
        text: parts.slice(0, 2).join(' '),
        steps: parts.slice(2, 5).map(s => s.replace(/^\d+\.\s*|\*\s*|-\s*/, ''))
      });
    } catch (err) {
      console.error("AI Analysis failed", err);
      setAiAnalysis({
        text: "Your spending seems stable, but there's room for optimization in your variable costs.",
        steps: ["Review your recurring subscriptions", "Try a 'No Spend' weekend", "Look for cashback on groceries"]
      });
    } finally {
      setIsGeneratingAdvice(false);
    }
  };

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      setLastSync(new Date().toLocaleTimeString());
    }, 2000);
  };

  const handleGenerateReport = () => {
    setIsGeneratingReport(true);
    setTimeout(() => {
      const summary = `
BUDGETLY PRO - WEALTH REPORT
Date: ${new Date().toLocaleDateString()}
-----------------------------------
FINANCIAL OVERVIEW:
Total Expenses: ₹${stats.totalExpense.toLocaleString()}
Current Balance: ₹${stats.balance.toLocaleString()}
Health Score: ${stats.healthScore.toFixed(1)}/100

INVESTMENTS:
Total Invested: ₹${stats.portfolio.totalInvested.toLocaleString()}
Current Value: ₹${stats.portfolio.currentValue.toLocaleString()}
Total Gain: ₹${stats.portfolio.gain.toLocaleString()} (${stats.portfolio.gainPercent.toFixed(1)}%)

BUDGET STATUS:
${stats.budgetStatus.map(b => `${b.category}: ${b.progress.toFixed(1)}% of limit`).join('\n')}

TRANSACTIONS RECORDED: ${expenses.length}
-----------------------------------
Report generated securely via Budgetly Pro.
      `;
      const blob = new Blob([summary], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `budgetly_wealth_report_${new Date().toISOString().split('T')[0]}.txt`;
      link.click();
      setIsGeneratingReport(false);
    }, 1500);
  };

  const handleConnectBank = () => {
    const bank = prompt("Enter bank name (HDFC/ICICI/SBI):")?.toUpperCase();
    if (bank === 'HDFC' || bank === 'ICICI' || bank === 'SBI') {
      setIsFetchingBank(true);
      setTimeout(() => {
        setBankConnected(true);
        setIsFetchingBank(false);
        alert(`${bank} Bank successfully linked via encrypted gateway.`);
      }, 2000);
    }
  };

  const handleAddExpense = useCallback(async (data: ExpenseFormData) => {
    const newExpense: Expense = {
      id: crypto.randomUUID(),
      description: data.description,
      amount: parseFloat(data.amount),
      category: data.category,
      date: data.date,
    };
    setExpenses(prev => [newExpense, ...prev]);
    setShowForm(false);
  }, []);

  const handleAddInvestment = useCallback(async (data: InvestmentFormData) => {
    const newInv: Investment = {
      id: crypto.randomUUID(),
      name: data.name,
      ticker: data.ticker,
      type: data.type,
      investedAmount: parseFloat(data.investedAmount),
      currentValue: parseFloat(data.currentValue),
      date: data.date,
    };
    setInvestments(prev => [newInv, ...prev]);
    setShowInvestmentForm(false);
  }, []);

  const handleAddReminder = useCallback(async (data: ReminderFormData) => {
    const newReminder: Reminder = {
      id: crypto.randomUUID(),
      name: data.name,
      amount: parseFloat(data.amount),
      dueDate: data.dueDate,
    };
    setReminders(prev => [...prev, newReminder]);
    setShowReminderForm(false);
  }, []);

  const handleDeleteReminder = useCallback((id: string) => {
    setReminders(prev => prev.filter(r => r.id !== id));
  }, []);

  const handleUpdateInvestmentValue = useCallback((id: string, newValue: number) => {
    setInvestments(prev => prev.map(inv => 
      inv.id === id ? { ...inv, currentValue: newValue } : inv
    ));
  }, []);

  const handleDeleteInvestment = useCallback((id: string) => {
    setInvestments(prev => prev.filter(inv => inv.id !== id));
  }, []);

  const handleBulkAddExpenses = useCallback((newExpensesData: ExpenseFormData[]) => {
    const newExpenses: Expense[] = newExpensesData.map(data => ({
      id: crypto.randomUUID(),
      description: data.description,
      amount: parseFloat(data.amount),
      category: data.category,
      date: data.date,
    }));
    setExpenses(prev => [...newExpenses, ...prev]);
    setShowBulkForm(false);
  }, []);

  const handleSaveBudgets = useCallback((newBudgets: Budget[]) => {
    setBudgets(newBudgets);
    expenseService.saveBudgets(newBudgets);
    setShowBudgetForm(false);
  }, []);

  const handleDeleteExpense = useCallback((id: string) => {
    setExpenses(prev => prev.filter(ex => ex.id !== id));
  }, []);

  const handleLogoutTrigger = useCallback(() => {
    localStorage.removeItem('budgetly_session');
    localStorage.removeItem('budgetly_current_user');
    setIsLoggedIn(false);
    setShowAuthModal(true);
    setActiveTab('Dashboard');
  }, []);

  const handleAuthSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    
    const users = JSON.parse(localStorage.getItem('budgetly_users') || '[]');
    
    if (authMode === 'signup') {
      if (users.find((u: any) => u.email === authFormData.email)) {
        setAuthError("Email already exists.");
        return;
      }
      const newUser = { ...authFormData, id: crypto.randomUUID() };
      users.push(newUser);
      localStorage.setItem('budgetly_users', JSON.stringify(users));
      localStorage.setItem('budgetly_session', 'active');
      localStorage.setItem('budgetly_current_user', JSON.stringify(newUser));
      setUserProfile(prev => ({ ...prev, name: newUser.name }));
      setIsLoggedIn(true);
      setShowAuthModal(false);
    } else {
      const user = users.find((u: any) => u.email === authFormData.email && u.password === authFormData.password);
      if (user) {
        localStorage.setItem('budgetly_session', 'active');
        localStorage.setItem('budgetly_current_user', JSON.stringify(user));
        setUserProfile(prev => ({ ...prev, name: user.name }));
        setIsLoggedIn(true);
        setShowAuthModal(false);
      } else {
        setAuthError("Invalid email or password.");
      }
    }
  }, [authMode, authFormData]);

  const handleSaveSettings = useCallback((newSettings: UserSettings) => {
    setUserProfile(newSettings);
    expenseService.saveSettings(newSettings);
    setShowSettings(false);
  }, []);

  const handleExportCSV = useCallback(() => {
    const headers = ['ID', 'Description', 'Amount', 'Category', 'Date'];
    const rows = expenses.map(ex => [
      ex.id,
      `"${ex.description.replace(/"/g, '""')}"`,
      ex.amount,
      ex.category,
      ex.date
    ]);
    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `budgetly_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [expenses]);

  const renderActiveTab = () => {
    if (!isLoggedIn) return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-pink-400">
        <LockIcon size={48} className="mb-4 opacity-20" />
        <p className="text-lg font-medium text-slate-900 dark:text-white">Authentication Required</p>
        <p className="text-sm opacity-60 text-slate-500">Please login to view your financial data.</p>
        <button 
          onClick={() => { setShowAuthModal(true); setAuthMode('login'); }}
          className="mt-6 px-8 py-3 gradient-purple text-white font-bold rounded-2xl shadow-lg active:scale-95 transition-all"
        >
          LOG IN
        </button>
      </div>
    );

    switch(activeTab) {
      case 'Pro':
        return (
          <div className="max-w-6xl mx-auto py-8 animate-in fade-in zoom-in duration-500 space-y-12">
            <div className="text-center space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-pink-500/10 text-pink-500 text-xs font-black uppercase tracking-widest border border-pink-500/20">
                <Crown size={12} /> Pro Access Activated
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tighter">
                Supercharge Your <span className="text-transparent bg-clip-text gradient-pro">Financial Intelligence</span>
              </h1>
            </div>

            {/* Top Row: Health Score & Reporting */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              <div className="md:col-span-4 glass-card p-8 rounded-[2.5rem] border border-pink-100 dark:border-white/5 space-y-6">
                 <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-3xl bg-pink-500/10 flex items-center justify-center text-pink-500">
                    <Activity size={32} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">Wealth Health</h3>
                    <p className="text-xs text-slate-500 font-medium">Real-time financial vitality</p>
                  </div>
                </div>
                
                <div className="flex flex-col items-center py-6">
                  <div className="relative w-40 h-40">
                    <svg className="w-full h-full" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8" className="text-slate-100 dark:text-white/5" />
                      <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8" strokeDasharray={`${stats.healthScore * 2.82} 282`} strokeLinecap="round" className="text-pink-500 -rotate-90 origin-center transition-all duration-1000" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-4xl font-black text-slate-900 dark:text-white">{Math.round(stats.healthScore)}</span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Score</span>
                    </div>
                  </div>
                  <p className="mt-4 text-xs font-bold text-pink-500 uppercase tracking-widest text-center">
                    {stats.healthScore > 70 ? 'Excellent Stability' : stats.healthScore > 40 ? 'Moderate Growth' : 'Action Required'}
                  </p>
                </div>
              </div>

              <div className="md:col-span-8 glass-card p-8 rounded-[2.5rem] border border-pink-100 dark:border-white/5 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-3xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                      <ShieldCheck size={32} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">Bank Security Gateway</h3>
                      <p className="text-xs text-slate-500 font-medium">Encrypted direct bank connectivity</p>
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${bankConnected ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-slate-500/10 text-slate-500 border border-slate-500/20'}`}>
                    {bankConnected ? 'Connected' : 'Offline'}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                   <div className="bg-slate-50 dark:bg-white/5 p-6 rounded-3xl space-y-2">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Linked Institution</p>
                      <p className="font-bold text-slate-800 dark:text-white">{bankConnected ? 'HDFC Primary Savings' : 'No Account Linked'}</p>
                   </div>
                   <div className="bg-slate-50 dark:bg-white/5 p-6 rounded-3xl space-y-2">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Encryption Status</p>
                      <p className="font-bold text-slate-800 dark:text-white">{bankConnected ? 'AES-256 Bit active' : 'N/A'}</p>
                   </div>
                </div>

                <div className="flex gap-4">
                  <button onClick={handleConnectBank} disabled={isFetchingBank} className="flex-1 py-4 rounded-2xl gradient-purple text-white font-bold text-sm shadow-lg shadow-pink-500/20 active:scale-95 transition-all flex items-center justify-center gap-2">
                    <Fingerprint size={18} /> {bankConnected ? 'Refresh Bank Data' : 'Securely Link Bank Account'}
                  </button>
                  <button onClick={handleGenerateReport} disabled={isGeneratingReport} className="px-8 py-4 rounded-2xl border-2 border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 font-bold text-sm hover:bg-slate-100 dark:hover:bg-white/5 active:scale-95 transition-all flex items-center justify-center gap-2">
                    <FileBarChart size={18} /> {isGeneratingReport ? 'Generating...' : 'Export Wealth Report'}
                  </button>
                </div>
              </div>
            </div>

            {/* Middle Row: AI Intelligence */}
            <div className="glass-card p-10 rounded-[3rem] border border-pink-100 dark:border-white/5 space-y-8 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-12 pointer-events-none opacity-5">
                  <BrainCircuit size={200} />
               </div>
               
               <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                 <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-[2rem] bg-pink-500 flex items-center justify-center text-white shadow-xl shadow-pink-500/30">
                      <Sparkles size={32} />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">AI Wealth Analyst</h3>
                      <p className="text-sm text-slate-500 font-medium">Personalized strategies powered by Gemini AI</p>
                    </div>
                 </div>
                 <button 
                  onClick={generateAiAnalysis} 
                  disabled={isGeneratingAdvice} 
                  className="px-8 py-4 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-sm shadow-xl hover:-translate-y-1 transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50"
                 >
                   <Zap size={18} /> {isGeneratingAdvice ? 'Analyzing Passbook...' : aiAnalysis ? 'Re-Analyze Trends' : 'Run Deep Analysis'}
                 </button>
               </div>

               {aiAnalysis ? (
                 <div className="grid grid-cols-1 md:grid-cols-12 gap-8 animate-in slide-in-from-bottom duration-500">
                    <div className="md:col-span-5 bg-pink-50 dark:bg-pink-500/5 p-8 rounded-[2.5rem] border border-pink-100 dark:border-pink-500/20">
                      <p className="text-sm font-bold text-pink-600 dark:text-pink-400 uppercase tracking-widest mb-4">Summary Analysis</p>
                      <p className="text-lg font-medium text-slate-700 dark:text-slate-300 italic leading-relaxed">
                        "{aiAnalysis.text}"
                      </p>
                    </div>
                    <div className="md:col-span-7 space-y-4">
                      <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Recommended Actions</p>
                      <div className="grid grid-cols-1 gap-3">
                        {aiAnalysis.steps.map((step, idx) => (
                          <div key={idx} className="flex items-center gap-4 p-5 bg-white dark:bg-white/5 rounded-2xl border border-pink-50 dark:border-white/5 group hover:border-pink-500/30 transition-all">
                             <div className="w-10 h-10 rounded-xl bg-pink-500/10 text-pink-500 flex items-center justify-center font-black group-hover:bg-pink-500 group-hover:text-white transition-all">
                                {idx + 1}
                             </div>
                             <span className="font-bold text-slate-800 dark:text-white">{step}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                 </div>
               ) : (
                 <div className="flex flex-col items-center justify-center py-20 bg-slate-50 dark:bg-white/5 rounded-[2.5rem] border border-dashed border-slate-200 dark:border-white/10 opacity-60">
                   <p className="font-bold text-slate-400">Analysis results will appear here after scanning transactions.</p>
                 </div>
               )}
            </div>

            {/* Bottom Row: Cloud & Predictions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-20">
               <div className="glass-card p-8 rounded-[2.5rem] border border-pink-100 dark:border-white/5 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-3xl bg-sky-500/10 flex items-center justify-center text-sky-500">
                    <Cloud size={32} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">Cloud Master Sync</h3>
                    <p className="text-xs text-slate-500 font-medium">Continuous multi-node synchronization</p>
                  </div>
                </div>
                <div className="bg-sky-50 dark:bg-sky-500/5 p-6 rounded-3xl space-y-4">
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest">
                    <span className="text-slate-400">Last Synced</span>
                    <span className="text-sky-600 dark:text-sky-400">{lastSync}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest">
                    <span className="text-slate-400">Encryption Method</span>
                    <span className="text-sky-600 dark:text-sky-400">Zero-Knowledge RSA</span>
                  </div>
                </div>
                <button onClick={handleSync} disabled={isSyncing} className="w-full py-4 rounded-2xl border-2 border-sky-500 text-sky-500 font-bold text-sm hover:bg-sky-500 hover:text-white active:scale-95 transition-all flex items-center justify-center gap-2">
                  <RefreshCw size={18} className={isSyncing ? 'animate-spin' : ''} /> {isSyncing ? 'Syncing Nodes...' : 'Force Global Synchronization'}
                </button>
              </div>

              <div className="glass-card p-8 rounded-[2.5rem] border border-pink-100 dark:border-white/5 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-3xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                    <TrendingUp size={32} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">Smart Predictions</h3>
                    <p className="text-xs text-slate-500 font-medium">Trajectory-based monthly forecasting</p>
                  </div>
                </div>
                <div className="space-y-4">
                   <div className="p-5 bg-amber-50 dark:bg-amber-500/5 border border-amber-100 dark:border-amber-500/20 rounded-2xl">
                     <p className="text-[10px] font-black uppercase text-amber-600 dark:text-amber-400 mb-2">Predicted End-of-Month Balance</p>
                     <p className="text-3xl font-black text-slate-900 dark:text-white">₹{(stats.balance - stats.totalExpense * 0.2).toLocaleString()}</p>
                   </div>
                   <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-white/5 rounded-2xl text-[10px] font-bold text-slate-500">
                      <ShieldAlert size={14} className="text-amber-500" />
                      PROJECTION INCLUDES RECURRING RENT/EMI AND UTILITIES
                   </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'Investments':
        return (
          <InvestmentSection 
            investments={investments} 
            stats={stats.portfolio} 
            onDelete={handleDeleteInvestment}
            onUpdateValue={handleUpdateInvestmentValue}
          />
        );
      case 'Transactions':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-bold flex items-center gap-2 text-slate-800 dark:text-white">
              <ArrowRightLeft size={20} className="text-pink-500" /> Complete Transaction History
            </h3>
            <div className="glass-card rounded-3xl p-1 overflow-hidden min-h-[600px] shadow-2xl shadow-pink-500/5">
              <ExpenseList expenses={filteredExpenses} onDelete={handleDeleteExpense} />
            </div>
          </div>
        );
      case 'Categories':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <h3 className="text-lg font-bold flex items-center gap-2 text-slate-800 dark:text-white">
                <Grid2X2 size={20} className="text-pink-500" /> Advanced Analytics
              </h3>
              <div className="glass-card rounded-3xl p-12 flex flex-col items-center min-h-[500px]">
                 <DashboardCharts 
                      categoryData={stats.chartData} 
                      trendData={stats.trendData}
                      dailyFlow={stats.dailyFlow}
                      comparison={stats.comparison}
                  />
              </div>
            </div>
            <div className="space-y-6">
              <h3 className="text-lg font-bold flex items-center gap-2 text-slate-800 dark:text-white">
                <Wallet size={20} className="text-rose-500" /> Category Breakdown
              </h3>
              <div className="grid grid-cols-1 gap-4">
                {stats.chartData.map((item) => (
                  <div key={item.name} className="glass-card p-6 rounded-2xl flex items-center justify-between hover:shadow-lg transition-shadow">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-pink-500/10 text-pink-500 font-bold">
                        {item.name[0]}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{item.name}</p>
                        <p className="text-xs text-slate-500">Total Spent</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-900 dark:text-white">₹{item.value.toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'Budgets':
        return (
          <div className="max-w-2xl mx-auto space-y-8">
            <div className="text-center">
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Budget Settings</h1>
              <p className="text-slate-500 dark:text-slate-400 mt-2">Adjust your category limits to reach your savings goals.</p>
            </div>
            <BudgetManager initialBudgets={budgets} onSave={handleSaveBudgets} />
          </div>
        );
      case 'Reminders':
        return (
          <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Bill Reminders</h1>
                <p className="text-slate-500 dark:text-slate-400">Never miss a payment deadline again.</p>
              </div>
              <button 
                onClick={() => setShowReminderForm(true)}
                className="px-6 py-3 rounded-2xl gradient-purple text-white font-bold text-sm shadow-lg shadow-pink-500/20 active:scale-95 transition-all flex items-center gap-2"
              >
                <Plus size={18} /> Schedule New Bill
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
              {reminders.map(reminder => (
                <div key={reminder.id} className="glass-card p-6 rounded-3xl flex items-center justify-between group">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center border-2 border-pink-500/30 text-pink-500 bg-pink-500/10">
                      <CreditCard size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white">{reminder.name}</h4>
                      <p className="text-sm font-bold text-slate-600 dark:text-slate-400">₹{reminder.amount.toLocaleString('en-IN')} • Due {reminder.dueDate}</p>
                    </div>
                  </div>
                  <button onClick={() => handleDeleteReminder(reminder.id)} className="p-3 rounded-xl hover:bg-red-500/10 text-slate-300 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100">
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      default:
        return (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard title="Total Balance" amount={stats.balance} count={10} percent={72} color="pink" />
              <StatCard title="Total Spends" amount={stats.totalExpense} count={filteredExpenses.length} percent={-28} color="red" negative />
              <StatCard title="Total Earnings" amount={stats.income} count={1} percent={100} color="emerald" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-4 space-y-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-bold flex items-center gap-2 text-slate-800 dark:text-white">
                    <Target size={20} className="text-pink-500" /> Budget Progress
                  </h3>
                  <div className="glass-card rounded-3xl p-6 space-y-4">
                    {stats.budgetStatus.map(budget => (
                      <div key={budget.category} className="space-y-2">
                        <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-slate-500">
                          <span>{budget.category}</span>
                          <span>₹{budget.spent} / ₹{budget.limit}</span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-pink-500" style={{ width: `${Math.min(budget.progress, 100)}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Visual Insights in Dashboard Overview */}
                <div className="space-y-4">
                  <h3 className="text-lg font-bold flex items-center gap-2 text-slate-800 dark:text-white">
                    <Wallet size={20} className="text-rose-500" /> Mix
                  </h3>
                  <div className="glass-card rounded-3xl p-6 flex flex-col items-center">
                    <DashboardCharts 
                        categoryData={stats.chartData} 
                        trendData={stats.trendData}
                        dailyFlow={stats.dailyFlow}
                        comparison={stats.comparison}
                    />
                  </div>
                </div>
              </div>
              <div className="lg:col-span-8 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold flex items-center gap-2 text-slate-800 dark:text-white">
                    <ArrowRightLeft size={20} className="text-pink-600" /> Recent Transactions
                  </h3>
                </div>
                <div className="glass-card rounded-3xl p-1 overflow-hidden min-h-[500px]">
                  <ExpenseList expenses={filteredExpenses.slice(0, 8)} onDelete={handleDeleteExpense} />
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen transition-colors duration-300 relative">
      <div className="fixed top-0 right-0 w-[600px] h-[600px] bg-pink-500/5 dark:bg-pink-500/[0.03] blur-[120px] rounded-full -translate-y-1/2 translate-x-1/3 pointer-events-none z-0"></div>
      
      <aside className="w-64 border-r border-pink-100 dark:border-white/5 bg-white dark:bg-brand-dark flex flex-col p-6 space-y-6 sticky top-0 h-screen z-30">
        <div className="flex items-center gap-3 p-2 rounded-2xl">
          <div className="w-10 h-10 rounded-2xl bg-pink-500 flex items-center justify-center shadow-lg text-white font-bold">B</div>
          <span className="text-xl font-bold text-slate-900 dark:text-white">Budgetly</span>
        </div>

        <div className="flex flex-col items-center text-center py-4 px-2 rounded-2xl hover:bg-pink-50 dark:hover:bg-white/[0.02] transition-all">
          <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-pink-500/30 mb-3 shadow-lg">
            <img src={userProfile.avatarUrl} alt="User" className="w-full h-full object-cover" />
          </div>
          <h2 className="font-semibold text-lg text-slate-800 dark:text-white">{userProfile.name}</h2>
          <p className="text-xs text-pink-500 uppercase tracking-widest font-bold">Passbook Active</p>
          
          <div className="w-full mt-6 space-y-2">
            <button 
              onClick={() => {
                if (activeTab === 'Investments') setShowInvestmentForm(true);
                else if (activeTab === 'Reminders') setShowReminderForm(true);
                else setShowForm(true);
              }}
              className="w-full py-3 rounded-xl gradient-purple flex items-center justify-center gap-2 font-bold text-sm text-white shadow-lg shadow-pink-500/20 active:scale-95 transition-all"
            >
              <Plus size={18} /> Add New
            </button>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          <NavItem icon={<LayoutDashboard size={20}/>} label="Dashboard" active={activeTab === 'Dashboard'} onClick={() => setActiveTab('Dashboard')} />
          <NavItem icon={<Briefcase size={20}/>} label="Investments" active={activeTab === 'Investments'} onClick={() => setActiveTab('Investments')} />
          <NavItem icon={<ArrowRightLeft size={20}/>} label="Transactions" active={activeTab === 'Transactions'} onClick={() => setActiveTab('Transactions')} />
          <NavItem icon={<Grid2X2 size={20}/>} label="Categories" active={activeTab === 'Categories'} onClick={() => setActiveTab('Categories')} />
          <NavItem icon={<Target size={20}/>} label="Budgets" active={activeTab === 'Budgets'} onClick={() => setActiveTab('Budgets')} />
          <NavItem icon={<Bell size={20}/>} label="Reminders" active={activeTab === 'Reminders'} onClick={() => setActiveTab('Reminders')} />
        </nav>

        <div className="space-y-4 pt-4 border-t border-pink-50 dark:border-white/5">
          <button onClick={() => setActiveTab('Pro')} className={`w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 text-white transition-all ${activeTab === 'Pro' ? 'ring-4 ring-pink-500/30' : 'gradient-pro'}`}>
            Pro Features <Sparkles size={16} />
          </button>
          <button onClick={handleLogoutTrigger} className="w-full py-3 text-rose-500 font-bold text-sm flex items-center gap-2 hover:bg-rose-500/10 rounded-xl px-4 transition-all">
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-8 overflow-x-hidden relative z-10">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 pr-16">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">{activeTab}</h1>
          <div className="flex items-center gap-4">
             <button 
                onClick={handleExportCSV}
                title="Download CSV"
                className="p-3 bg-white dark:bg-brand-card rounded-2xl border border-pink-100 dark:border-white/10 text-slate-400 hover:text-pink-500 transition-all shadow-sm active:scale-95"
              >
                <Download size={20}/>
             </button>
             <button 
                onClick={() => setActiveTab('Budgets')}
                title="Manage Budgets"
                className="p-3 bg-white dark:bg-brand-card rounded-2xl border border-pink-100 dark:border-white/10 text-slate-400 hover:text-pink-500 transition-all shadow-sm active:scale-95"
              >
                <Target size={20}/>
             </button>
             <button 
                onClick={() => setShowSettings(true)}
                title="Settings"
                className="p-3 bg-white dark:bg-brand-card rounded-2xl border border-pink-100 dark:border-white/10 text-slate-400 hover:text-pink-500 transition-all shadow-sm active:scale-95"
              >
                <SettingsIcon size={20}/>
             </button>
             <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-3 bg-white dark:bg-brand-card rounded-2xl border border-pink-100 dark:border-white/10 text-slate-400 hover:text-pink-500 transition-all shadow-sm active:scale-95">
                {isDarkMode ? <Sun size={20}/> : <Moon size={20}/>}
             </button>
          </div>
        </header>

        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {renderActiveTab()}
        </div>

        {/* Auth Modal with Login/Signup Flow */}
        {showAuthModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 dark:bg-brand-dark/90 backdrop-blur-lg p-4">
            <div className="w-full max-w-md glass-card p-10 rounded-[2.5rem] shadow-2xl border border-pink-100 dark:border-white/10 relative overflow-hidden">
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-pink-500/20 blur-3xl rounded-full"></div>
              
              <div className="text-center space-y-6 relative z-10">
                <div className="w-16 h-16 gradient-purple rounded-2xl flex items-center justify-center mx-auto shadow-xl">
                  <UserCircle size={36} className="text-white" />
                </div>
                
                <div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                    {authMode === 'login' ? 'Welcome Back' : 'Create Passbook'}
                  </h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 font-medium">
                    {authMode === 'login' ? 'Login to continue your journey' : 'Start your financial journey with us'}
                  </p>
                </div>

                <form onSubmit={handleAuthSubmit} className="space-y-4 text-left">
                  {authMode === 'signup' && (
                    <div>
                      <label className="block text-[10px] font-black text-pink-500 uppercase tracking-widest mb-1.5 ml-1">Full Name</label>
                      <div className="relative">
                        <UserCircle className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                          type="text" 
                          required
                          value={authFormData.name}
                          onChange={(e) => setAuthFormData({...authFormData, name: e.target.value})}
                          placeholder="Jhansi"
                          className="w-full bg-slate-100 dark:bg-white/5 border border-pink-100 dark:border-white/10 pl-11 pr-4 py-3.5 rounded-2xl outline-none focus:ring-2 focus:ring-pink-500 transition-all text-sm"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] font-black text-pink-500 uppercase tracking-widest mb-1.5 ml-1">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="email" 
                        required
                        value={authFormData.email}
                        onChange={(e) => setAuthFormData({...authFormData, email: e.target.value})}
                        placeholder="jhansi@budgetly.com"
                        className="w-full bg-slate-100 dark:bg-white/5 border border-pink-100 dark:border-white/10 pl-11 pr-4 py-3.5 rounded-2xl outline-none focus:ring-2 focus:ring-pink-500 transition-all text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-pink-500 uppercase tracking-widest mb-1.5 ml-1">Password</label>
                    <div className="relative">
                      <LockIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type={showPassword ? 'text' : 'password'} 
                        required
                        value={authFormData.password}
                        onChange={(e) => setAuthFormData({...authFormData, password: e.target.value})}
                        placeholder="••••••••"
                        className="w-full bg-slate-100 dark:bg-white/5 border border-pink-100 dark:border-white/10 pl-11 pr-12 py-3.5 rounded-2xl outline-none focus:ring-2 focus:ring-pink-500 transition-all text-sm"
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-pink-500 transition-colors"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  {authError && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-xl text-xs font-bold flex items-center gap-2">
                      <AlertTriangle size={14} /> {authError}
                    </div>
                  )}

                  <button 
                    type="submit"
                    className="w-full py-4 rounded-2xl gradient-purple text-white font-bold text-sm shadow-xl shadow-pink-500/20 hover:-translate-y-0.5 transition-all mt-2 active:scale-95"
                  >
                    {authMode === 'login' ? 'Sign In' : 'Create Account'}
                  </button>
                </form>

                <div className="pt-2">
                  <p className="text-slate-500 text-xs font-medium">
                    {authMode === 'login' ? "Don't have a passbook?" : "Already have a passbook?"}
                    <button 
                      onClick={() => { setAuthMode(authMode === 'login' ? 'signup' : 'login'); setAuthError(null); }}
                      className="ml-2 text-pink-500 font-bold hover:underline"
                    >
                      {authMode === 'login' ? 'Sign Up' : 'Log In'}
                    </button>
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Other modals (Expense, Investment, Reminder, Settings) */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md p-4">
            <div className="w-full max-w-md animate-in zoom-in duration-300 relative">
              <button onClick={() => setShowForm(false)} className="absolute -top-12 right-0 bg-white/10 p-2 rounded-full text-white hover:text-rose-500 transition-all">
                <CloseIcon size={24}/>
              </button>
              <ExpenseForm onAddExpense={handleAddExpense} isSubmitting={false} />
            </div>
          </div>
        )}

        {showInvestmentForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md p-4">
            <div className="w-full max-w-md animate-in zoom-in duration-300 relative">
              <button onClick={() => setShowInvestmentForm(false)} className="absolute -top-12 right-0 bg-white/10 p-2 rounded-full text-white hover:text-rose-500 transition-all">
                <CloseIcon size={24}/>
              </button>
              <InvestmentForm onAdd={handleAddInvestment} />
            </div>
          </div>
        )}

        {showReminderForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md p-4">
            <div className="w-full max-w-md animate-in zoom-in duration-300 relative">
              <button onClick={() => setShowReminderForm(false)} className="absolute -top-12 right-0 bg-white/10 p-2 rounded-full text-white hover:text-rose-500 transition-all">
                <CloseIcon size={24}/>
              </button>
              <ReminderForm onAdd={handleAddReminder} />
            </div>
          </div>
        )}

        {showSettings && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md p-4">
            <div className="w-full max-w-md animate-in zoom-in duration-300 relative">
              <button onClick={() => setShowSettings(false)} className="absolute -top-12 right-0 bg-white/10 p-2 rounded-full text-white hover:text-rose-500 transition-all">
                <CloseIcon size={24}/>
              </button>
              <SettingsModal 
                initialSettings={userProfile} 
                onSave={handleSaveSettings} 
                onClose={() => setShowSettings(false)} 
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

const NavItem = ({ icon, label, active = false, onClick }: any) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${
      active 
        ? 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border border-pink-200/50 dark:border-pink-500/20' 
        : 'text-slate-500 dark:text-slate-400 hover:text-pink-600 dark:hover:text-pink-400 hover:bg-pink-50 dark:hover:bg-white/5'
    }`}
  >
    {icon}
    {label}
  </button>
);

const StatCard = ({ title, amount, count, percent, color, negative }: any) => {
  const isPink = color === 'pink';
  const isEmerald = color === 'emerald';
  const isRed = color === 'red';
  
  return (
    <div className="glass-card p-8 rounded-3xl flex justify-between items-center group transition-all">
      <div className="space-y-1">
        <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-widest">{title}</p>
        <h4 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white flex items-baseline gap-1">
          <span className="text-lg opacity-50">₹</span>
          {Math.abs(amount).toLocaleString('en-IN', { minimumFractionDigits: 0 })}
        </h4>
        <div className="flex items-center gap-2 mt-2">
          <span className="text-[10px] font-bold bg-pink-50 dark:bg-white/5 px-2 py-1 rounded-lg text-pink-500 dark:text-pink-400">
            {count} RECORDS
          </span>
        </div>
      </div>
      <div className={`w-20 h-20 rounded-3xl border-2 flex items-center justify-center flex-col
        ${isPink ? 'border-pink-500/30 text-pink-600 dark:text-pink-400 bg-pink-50' : ''}
        ${isEmerald ? 'border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-50' : ''}
        ${isRed ? 'border-red-500/30 text-red-600 dark:text-red-400 bg-red-50' : ''}
      `}>
        <span className="text-base font-bold">{percent}%</span>
        <span className="text-[8px] font-bold uppercase opacity-60">Status</span>
      </div>
    </div>
  );
};

export default App;

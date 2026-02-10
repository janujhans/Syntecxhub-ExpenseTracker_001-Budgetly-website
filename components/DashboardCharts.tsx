
import React, { useState } from 'react';
import { 
  PieChart, Pie, Cell, 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  BarChart, Bar, 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Tooltip 
} from 'recharts';
import { CategoryStats } from '../types';
import { LayoutGrid, TrendingUp, ArrowUpDown, Activity, Hexagon } from 'lucide-react';

interface DashboardChartsProps {
  categoryData: CategoryStats[];
  trendData: { name: string, value: number }[];
  dailyFlow: { day: number, amount: number, cumulative: number }[];
  comparison: { curTotal: number, prevTotal: number };
}

// Updated COLORS to start with pinks/roses
const COLORS = ['#db2777', '#f472b6', '#e11d48', '#fb7185', '#be185d', '#fda4af', '#f9a8d4', '#9d174d'];

const DashboardCharts: React.FC<DashboardChartsProps> = ({ categoryData, trendData, dailyFlow, comparison }) => {
  const [activeView, setActiveView] = useState<'distribution' | 'trend' | 'flow' | 'radar' | 'comparison'>('distribution');
  const isDarkMode = document.documentElement.classList.contains('dark');
  
  const tooltipBg = isDarkMode ? '#2d0a15' : '#ffffff';
  const tooltipBorder = isDarkMode ? 'rgba(251,113,133,0.1)' : '#fce7f3';
  const tooltipText = isDarkMode ? '#ffffff' : '#be185d';
  const gridColor = isDarkMode ? 'rgba(251,113,133,0.05)' : '#fdf2f8';

  const formatCurrency = (val: number) => `₹${val.toLocaleString('en-IN')}`;

  const renderContent = () => {
    switch (activeView) {
      case 'trend':
        return (
          <div className="h-[300px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#db2777" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#db2777" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#db2777', opacity: 0.6 }} 
                  dy={10}
                />
                <YAxis hide />
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ 
                    backgroundColor: tooltipBg, 
                    borderRadius: '12px', 
                    border: `1px solid ${tooltipBorder}`,
                    color: tooltipText,
                    boxShadow: '0 10px 15px -3px rgba(219, 39, 119, 0.1)',
                    fontSize: '12px'
                  }}
                  itemStyle={{ color: tooltipText }}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#db2777" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        );

      case 'flow':
        return (
          <div className="h-[300px] w-full mt-4">
             <div className="mb-4 text-center">
                <p className="text-[10px] uppercase tracking-widest text-pink-400 font-bold">Burnout Velocity (Cumulative)</p>
             </div>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyFlow}>
                <defs>
                  <linearGradient id="colorFlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#ec4899', opacity: 0.6 }} 
                  label={{ value: 'Day of Month', position: 'insideBottom', offset: -5, fontSize: 10, fill: '#ec4899' }}
                />
                <YAxis tick={{ fontSize: 10, fill: '#ec4899' }} axisLine={false} tickLine={false} tickFormatter={(val) => `₹${val/1000}k`} />
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ 
                    backgroundColor: tooltipBg, 
                    borderRadius: '12px', 
                    border: `1px solid ${tooltipBorder}`,
                    color: tooltipText,
                    fontSize: '12px'
                  }}
                />
                <Area 
                  type="stepAfter" 
                  dataKey="cumulative" 
                  stroke="#ec4899" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorFlow)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        );

      case 'radar':
        return (
          <div className="h-[300px] w-full mt-4 flex flex-col items-center">
             <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={categoryData}>
                  <PolarGrid stroke={gridColor} />
                  <PolarAngleAxis dataKey="name" tick={{ fontSize: 9, fill: '#db2777' }} />
                  <PolarRadiusAxis hide />
                  <Radar
                    name="Spending Balance"
                    dataKey="value"
                    stroke="#db2777"
                    fill="#db2777"
                    fillOpacity={0.5}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: tooltipBg, 
                      borderRadius: '12px', 
                      border: `1px solid ${tooltipBorder}`,
                      color: tooltipText,
                      fontSize: '12px'
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
              <p className="text-[10px] text-pink-500 dark:text-pink-400 font-bold uppercase tracking-widest mt-2">Spending Personality Shape</p>
          </div>
        );

      case 'comparison':
        const compData = [
          { name: 'Prev Month', value: comparison.prevTotal, fill: '#fbcfe8' },
          { name: 'Current', value: comparison.curTotal, fill: '#db2777' }
        ];
        const diff = comparison.curTotal - comparison.prevTotal;
        const percent = comparison.prevTotal > 0 ? (diff / comparison.prevTotal) * 100 : 0;

        return (
          <div className="h-[300px] w-full flex flex-col items-center mt-4">
             <div className="flex-1 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={compData}>
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#db2777' }} 
                    dy={5}
                  />
                  <YAxis hide />
                  <Tooltip 
                    cursor={{fill: 'rgba(219,39,119,0.05)'}}
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{ 
                      backgroundColor: tooltipBg, 
                      borderRadius: '12px', 
                      border: `1px solid ${tooltipBorder}`,
                      color: tooltipText,
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
             </div>
             <div className="mt-4 text-center">
                <p className="text-[10px] uppercase tracking-widest text-pink-500 font-bold mb-1">MoM Performance</p>
                <p className={`text-sm font-bold ${percent >= 0 ? 'text-rose-600' : 'text-emerald-500'}`}>
                   {percent >= 0 ? '↑' : '↓'} {Math.abs(percent).toFixed(1)}% {percent >= 0 ? 'Increase' : 'Savings'}
                </p>
             </div>
          </div>
        );

      default:
        return (
          <>
            <div className="h-[300px] w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData.length > 0 ? categoryData : [{ name: 'Empty', value: 1 }]}
                    innerRadius={80}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                    cornerRadius={10}
                  >
                    {(categoryData.length > 0 ? categoryData : [{ name: 'Empty', value: 1 }]).map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={categoryData.length > 0 ? COLORS[index % COLORS.length] : (isDarkMode ? 'rgba(251,113,133,0.05)' : '#fdf2f8')} 
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{ 
                      backgroundColor: tooltipBg, 
                      borderRadius: '12px', 
                      border: `1px solid ${tooltipBorder}`,
                      color: tooltipText,
                      boxShadow: '0 10px 15px -3px rgba(219, 39, 119, 0.1)',
                      fontSize: '12px'
                    }}
                    itemStyle={{ color: tooltipText }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[10px] text-pink-400 dark:text-pink-500 uppercase font-bold tracking-widest">Spent</span>
                <span className="text-2xl font-bold text-slate-900 dark:text-white transition-colors">
                  ₹{categoryData.reduce((a,b) => a + b.value, 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </span>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 w-full px-2">
              {categoryData.slice(0, 6).map((item, idx) => (
                <div key={item.name} className="flex items-center gap-2 overflow-hidden">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                    <span className="text-[11px] text-pink-500 dark:text-pink-400 truncate font-medium">{item.name}</span>
                </div>
              ))}
            </div>
          </>
        );
    }
  };

  return (
    <div className="w-full">
      <div className="flex bg-pink-50 dark:bg-black/20 p-1 rounded-xl mb-6 flex-wrap">
         <TabButton 
            active={activeView === 'distribution'} 
            onClick={() => setActiveView('distribution')} 
            icon={<LayoutGrid size={14} />} 
            label="Mix" 
         />
         <TabButton 
            active={activeView === 'trend'} 
            onClick={() => setActiveView('trend')} 
            icon={<TrendingUp size={14} />} 
            label="Trend" 
         />
         <TabButton 
            active={activeView === 'flow'} 
            onClick={() => setActiveView('flow')} 
            icon={<Activity size={14} />} 
            label="Flow" 
         />
         <TabButton 
            active={activeView === 'radar'} 
            onClick={() => setActiveView('radar')} 
            icon={<Hexagon size={14} />} 
            label="Radar" 
         />
         <TabButton 
            active={activeView === 'comparison'} 
            onClick={() => setActiveView('comparison')} 
            icon={<ArrowUpDown size={14} />} 
            label="MoM" 
         />
      </div>

      <div className="animate-in fade-in duration-500 min-h-[350px]">
        {renderContent()}
      </div>
    </div>
  );
};

const TabButton = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: any, label: string }) => (
  <button 
    onClick={onClick}
    className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all min-w-[60px]
      ${active 
        ? 'bg-white dark:bg-pink-500 text-pink-600 dark:text-white shadow-sm' 
        : 'text-pink-400 dark:text-pink-500 hover:text-pink-600 dark:hover:text-pink-300'
      }`}
  >
    {icon}
    <span className="hidden lg:inline">{label}</span>
  </button>
);

export default React.memo(DashboardCharts);

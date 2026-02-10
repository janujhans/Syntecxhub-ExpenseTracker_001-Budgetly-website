
import React from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip 
} from 'recharts';

interface InvestmentChartsProps {
  allocationData: { name: string, value: number }[];
}

const COLORS = ['#be185d', '#db2777', '#ec4899', '#f472b6', '#fb7185', '#fda4af', '#f9a8d4'];

const InvestmentCharts: React.FC<InvestmentChartsProps> = ({ allocationData }) => {
  const isDarkMode = document.documentElement.classList.contains('dark');
  
  const tooltipBg = isDarkMode ? '#2d0a15' : '#ffffff';
  const tooltipBorder = isDarkMode ? 'rgba(251,113,133,0.1)' : '#fce7f3';
  const tooltipText = isDarkMode ? '#ffffff' : '#db2777';

  const formatCurrency = (val: number) => `₹${val.toLocaleString('en-IN')}`;

  const totalValue = allocationData.reduce((acc, curr) => acc + curr.value, 0);

  if (allocationData.length === 0) {
    return <div className="text-pink-400 italic text-sm text-center">No investment data to visualize.</div>;
  }

  return (
    <div className="w-full h-full flex flex-col items-center">
      <div className="h-[200px] w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={allocationData}
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
              stroke="none"
              cornerRadius={8}
            >
              {allocationData.map((_, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS[index % COLORS.length]} 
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
          <span className="text-[10px] text-pink-400 dark:text-pink-500 uppercase font-bold tracking-widest">Wealth</span>
          <span className="text-lg font-bold text-slate-900 dark:text-white">
            ₹{(totalValue / 1000).toFixed(1)}k
          </span>
        </div>
      </div>
      
      <div className="mt-4 grid grid-cols-1 gap-2 w-full px-4 overflow-y-auto max-h-[150px]">
        {allocationData.map((item, idx) => {
          const percent = ((item.value / totalValue) * 100).toFixed(0);
          return (
            <div key={item.name} className="flex items-center justify-between text-xs font-medium text-pink-500 dark:text-pink-400">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                <span>{item.name}</span>
              </div>
              <span className="font-bold text-slate-700 dark:text-slate-200">{percent}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default React.memo(InvestmentCharts);

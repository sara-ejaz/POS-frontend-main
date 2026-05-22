import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { ChevronDown } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

const SalesChart = ({ data: dashboardData }) => {
  const { t } = useTranslation();
  const chartData = dashboardData?.transactions && dashboardData.transactions.length > 0 
    ? dashboardData.transactions.map(t => {
        const time = new Date(t.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        return { name: time, revenue: t.total_amount };
      })
    : [{ name: t('no_sales_today'), revenue: 0 }];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col h-full">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-xl font-bold text-slate-800 leading-tight">{t('todays_sales_trend')}</h3>
          <p className="text-[11px] font-bold text-slate-400 tracking-wider uppercase mt-1">
            {t('realtime_analysis')}
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-lg">
          {t('daily_view')}
        </div>
      </div>

      <div className="flex-1 w-full min-h-300px">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#e13a37" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#e13a37" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              dy={10}
            />
            <YAxis hide domain={['dataMin - 500', 'dataMax + 500']} />
            <Tooltip 
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }}
              itemStyle={{ color: '#1e293b', fontWeight: 'bold' }}
              labelStyle={{ color: '#64748b', fontSize: '12px', marginBottom: '4px' }}
            />
            <Area 
              type="monotone" 
              dataKey="revenue" 
              stroke="#e13a37" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorRevenue)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default SalesChart;

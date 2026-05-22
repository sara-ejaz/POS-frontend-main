import React from 'react';
import { Banknote, Wallet, ShoppingBag, AlertTriangle } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

const StatCards = ({ data, topSeller }) => {
  const { t } = useTranslation();
  const dynamicStats = [
    {
      title: t('todays_revenue'),
      value: `$${(data?.totalRevenue || 0).toFixed(2)}`,
      change: t('daily'),
      trend: "up",
      icon: Banknote,
      iconBg: "bg-red-50 text-[#e13a37]",
      badgeColor: "text-emerald-500 bg-emerald-50"
    },
    {
      title: t('daily_transactions'),
      value: `${data?.totalTransactions || 0}`,
      change: t('current'),
      trend: "up",
      icon: Wallet,
      iconBg: "bg-red-50 text-[#e13a37]",
      badgeColor: "text-emerald-500 bg-emerald-50"
    },
    {
      title: t('top_seller'),
      value: topSeller?.productDetails?.name || "-",
      change: `${topSeller?.totalQuantity || 0} ${t('sold')}`,
      trend: "up",
      icon: ShoppingBag,
      iconBg: "bg-red-50 text-[#e13a37]",
      badgeColor: "text-rose-500 bg-rose-50"
    },
    {
      title: t('inventory_health'),
      value: t('ok'),
      change: t('system'),
      trend: "alert",
      icon: AlertTriangle,
      iconBg: "bg-red-50 text-[#e13a37]",
      badgeColor: "text-amber-500 bg-amber-50"
    }
  ];
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {dynamicStats.map((stat, i) => (
        <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.iconBg}`}>
              <stat.icon className="w-5 h-5" strokeWidth={2.5} />
            </div>
            <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${stat.badgeColor}`}>
              {stat.change}
            </span>
          </div>
          <div>
            <p className="text-slate-500 text-sm font-medium mb-1">{stat.title}</p>
            <h3 className="text-2xl font-bold text-slate-800">{stat.value}</h3>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatCards;

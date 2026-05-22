import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { TrendingUp, DollarSign, ShoppingCart, Users, AlertTriangle, Package } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

const fmt = (n) => `$${(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function StatCard({ icon: Icon, label, value, color }) {
  const colors = {
    red:    { bg: 'bg-red-50',    icon: 'text-[#e13a37]',  ring: 'bg-red-100'    },
    green:  { bg: 'bg-green-50',  icon: 'text-green-600',  ring: 'bg-green-100'  },
    amber:  { bg: 'bg-amber-50',  icon: 'text-amber-600',  ring: 'bg-amber-100'  },
    blue:   { bg: 'bg-blue-50',   icon: 'text-blue-600',   ring: 'bg-blue-100'   },
  };
  const c = colors[color] || colors.red;
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-4">
      <div className={`${c.ring} p-3 rounded-xl`}>
        <Icon size={22} className={c.icon} />
      </div>
      <div>
        <p className="text-sm font-medium text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  );
}

export default function Dashboard({ token, user }) {
  const { t } = useTranslation();
  const [stats, setStats]       = useState(null);
  const [admins, setAdmins]     = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading]   = useState(true);

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    const load = async () => {
      const [dailyRes, adminsRes, productsRes] = await Promise.allSettled([
        axios.get('/api/analytics/daily',       { headers }),
        axios.get('/api/super-admin/admins',    { headers }),
        axios.get('/api/products?limit=1000',   { headers }),
      ]);
      if (dailyRes.status  === 'fulfilled') setStats(dailyRes.value.data);
      if (adminsRes.status === 'fulfilled') setAdmins(adminsRes.value.data || []);

      if (productsRes.status === 'fulfilled') {
        const allProducts = productsRes.value.data?.data || [];
        const low = allProducts.filter(p => p.stock >= 0 && p.stock <= 10);
        setLowStock(low);
      }
      setLoading(false);
    };
    load();
  }, [token]);

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#e13a37]" />
    </div>
  );

  const s = stats?.summary || {};
  const topProducts = stats?.topProducts || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {t('welcome_back')}, {user?.name?.split(' ')[0] || t('super_admin')} 👋
        </h1>
        <p className="text-sm text-gray-500 mt-1">{t('platform_overview')}</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={DollarSign}  label={t('today_revenue')}     value={fmt(s.totalRevenue)}   color="red"   />
        <StatCard icon={TrendingUp}  label={t('amount_collected')}  value={fmt(s.totalCollected)} color="green" />
        <StatCard icon={ShoppingCart} label={t('total_sales')}      value={s.totalSalesCount || 0} color="amber" />
        <StatCard icon={Users}        label={t('active_admins')}    value={admins.length}          color="blue"  />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-base font-bold text-gray-900 mb-4">🔥 {t('top_products_today')}</h3>
          {topProducts.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <Package size={36} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm">{t('no_sales_recorded')}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {topProducts.slice(0, 5).map((p, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-7 h-7 rounded-lg bg-red-50 text-[#e13a37] flex items-center justify-center text-xs font-bold shrink-0">
                    #{i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{p.productDetails?.name || 'Unknown'}</p>
                    <p className="text-xs text-gray-500">{p.totalQtySold} {t('units_sold')}</p>
                  </div>
                  <span className="text-sm font-bold text-green-600">{fmt(p.productRevenue)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-gray-900">⚠️ {t('low_stock_alerts')}</h3>
            {lowStock.length > 0 && (
              <span className="text-xs font-semibold bg-amber-50 text-amber-600 border border-amber-200 px-2.5 py-1 rounded-full">
                {lowStock.length} {t('items')}
              </span>
            )}
          </div>
          {lowStock.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <Package size={36} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm">{t('all_well_stocked')}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {lowStock.slice(0, 6).map((p) => (
                <div key={p._id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                    p.stock === 0 ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'
                  }`}>
                    {p.stock}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{p.name}</p>
                    <p className="text-xs text-gray-500">{t(p.category?.toLowerCase()) || p.category}</p>
                  </div>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    p.stock === 0 ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'
                  }`}>
                    {p.stock === 0 ? t('out_of_stock') : t('low')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Admin quick list */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-gray-900">👥 {t('registered_admins')}</h3>
          <span className="text-xs font-semibold bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">{admins.length} {t('total')}</span>
        </div>
        {admins.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <Users size={36} className="mx-auto mb-2 opacity-30" />
            <p className="text-sm">{t('no_admins_yet')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="pb-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">{t('name')}</th>
                  <th className="pb-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">{t('username')}</th>
                  <th className="pb-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">{t('email')}</th>
                  <th className="pb-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">{t('joined')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {admins.map(a => (
                  <tr key={a._id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-full bg-[#e13a37] flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {a.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <span className="font-semibold text-gray-900">{a.name}</span>
                      </div>
                    </td>
                    <td className="py-3 text-gray-500">@{a.username}</td>
                    <td className="py-3 text-gray-500">{a.email || '—'}</td>
                    <td className="py-3 text-gray-400 text-xs">{new Date(a.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

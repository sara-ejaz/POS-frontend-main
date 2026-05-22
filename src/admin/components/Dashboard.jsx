import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  TrendingUp, 
  Users, 
  Package, 
  AlertTriangle, 
  DollarSign, 
  ShoppingBag,
  ArrowRight,
  RefreshCw,
  BarChart3
} from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

const fmt = (n) => `$${(n || 0).toFixed(2)}`;

export default function Dashboard() {
  const { t } = useTranslation();
  const [period, setPeriod] = useState('daily'); // 'daily' | 'weekly' | 'monthly'
  const [data, setData] = useState({
    sales: { totalRevenue: 0, totalTransactions: 0, transactions: [] },
    topSellers: [],
    lowStock: [],
    staffCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError('');
  const getCleanToken = () => {
    let t = localStorage.getItem('token') || localStorage.getItem('sa_token');
    if (t && t.startsWith('"') && t.endsWith('"')) t = t.slice(1, -1);
    return t;
  };
  const token = getCleanToken();
  const headers = { Authorization: `Bearer ${token}` };

    try {
      const [salesRes, topRes, productsRes, staffRes] = await Promise.allSettled([
        axios.get(`/api/analytics/${period}`, { headers }),
        axios.get('/api/analytics/top-products', { headers }),
        axios.get('/api/products?limit=1000', { headers }),
        axios.get('/api/admin/my-staff', { headers })
      ]);

      const salesRaw    = salesRes.status    === 'fulfilled' ? salesRes.value.data    : null;
      const topRaw      = topRes.status      === 'fulfilled' ? topRes.value.data      : null;
      const allProducts = productsRes.status === 'fulfilled' ? (productsRes.value.data?.data || []) : [];
      const staffRaw    = staffRes.status    === 'fulfilled' ? staffRes.value.data    : null;

      // Compute low-stock client-side — same logic as ProductTable (stock <= 10)
      const lowStockItems = allProducts.filter(p => p.stock >= 0 && p.stock <= 10);

      setData({
        sales: salesRaw
          ? { 
              totalRevenue: salesRaw.summary?.totalRevenue || 0, 
              totalTransactions: salesRaw.summary?.totalSalesCount || 0, 
              transactions: salesRaw.salesDetails || [] 
            }
          : { totalRevenue: 0, totalTransactions: 0, transactions: [] },
        topSellers: Array.isArray(topRaw) ? topRaw : (topRaw?.data || []),
        lowStock:   lowStockItems,
        staffCount: Array.isArray(staffRaw?.staff) ? staffRaw.staff.length : 0,
      });
    } catch (e) {
      setError(t('failed_to_load_dashboard'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [period]);

  return (
    <div className="space-y-6">
      {/* Period Switcher & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 capitalize">{t(period)} {t('overview')}</h1>
          <p className="text-sm text-gray-500 mt-1">{t('dashboard_desc')}</p>
        </div>
        
        <div className="flex gap-2 bg-white border border-gray-200 rounded-xl p-1 w-fit shadow-sm">
          {['daily', 'weekly', 'monthly'].map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all uppercase tracking-wider ${
                period === p 
                  ? 'bg-[#e13a37] text-white shadow-sm' 
                  : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              {t(p)}
            </button>
          ))}
          <button 
            onClick={fetchData}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors ml-1"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          icon={<DollarSign size={20} />} 
          label={t('total_revenue')} 
          value={fmt(data.sales.totalRevenue)} 
          color="bg-green-50 text-green-600"
        />
        <StatCard 
          icon={<ShoppingBag size={20} />} 
          label={t('sales_volume')} 
          value={data.sales.totalTransactions} 
          color="bg-blue-50 text-blue-600"
        />
        <StatCard 
          icon={<Users size={20} />} 
          label={t('team_members')} 
          value={data.staffCount} 
          color="bg-purple-50 text-purple-600"
        />
        <StatCard 
          icon={<AlertTriangle size={20} />} 
          label={t('low_stock_alerts')} 
          value={data.lowStock.length} 
          color={data.lowStock.length > 0 ? "bg-red-50 text-red-600" : "bg-gray-50 text-gray-400"}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <TrendingUp size={18} className="text-[#e13a37]" />
              {t(period)} {t('transactions')}
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-gray-50/50">
                  <th className="px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('receipt_id')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('date')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('amount')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.sales.transactions.length > 0 ? (
                  data.sales.transactions.slice(0, 8).map((s) => (
                    <tr key={s.receipt_id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs text-gray-600">{s.receipt_id}</td>
                      <td className="px-6 py-4 text-gray-500">
                        {period === 'daily' 
                          ? new Date(s.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                          : new Date(s.date).toLocaleDateString()
                        }
                      </td>
                      <td className="px-6 py-4 font-bold text-gray-900">{fmt(s.total_amount)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-gray-400 text-sm">{t('no_transactions_found')}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Sellers */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <BarChart3 size={18} className="text-amber-500" />
              {t('top_selling_products')}
            </h3>
          </div>
          <div className="p-4 space-y-4">
            {data.topSellers.length > 0 ? (
              data.topSellers.map((item, idx) => (
                <div key={item._id} className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-gray-50 flex items-center justify-center text-xs font-bold text-gray-400">
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{item.productDetail?.name || t('unknown_product')}</p>
                    <p className="text-xs text-gray-500">{item.totalQty} {t('units_sold')}</p>
                  </div>
                  <div className="text-sm font-bold text-green-600">
                    {fmt(item.revenue)}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-400 text-sm">{t('no_sales_data')}</div>
            )}
          </div>
        </div>
      </div>

      {/* Low Stock Alerts */}
      {data.lowStock.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-red-50/50">
            <h3 className="font-bold text-red-700 flex items-center gap-2">
              <AlertTriangle size={18} />
              {t('critical_low_stock')}
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
            {data.lowStock.slice(0, 6).map(item => (
              <div key={item._id} className="flex items-center justify-between p-3 border border-red-100 rounded-xl bg-white">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-gray-50 flex items-center justify-center">
                    <Package size={20} className="text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-500">{item.category}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-red-600">{item.stock}</p>
                  <p className="text-[10px] text-gray-400 uppercase font-bold">{t('in_stock')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
      <div className={`p-3 rounded-xl ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{label}</p>
        <h3 className="text-xl font-bold text-gray-900 mt-0.5">{value}</h3>
      </div>
    </div>
  );
}

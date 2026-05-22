import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { DollarSign, TrendingUp, ShoppingCart, Users, Package } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

const fmt = (n) => `$${(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function Analytics({ token }) {
  const { t } = useTranslation();
  const [period, setPeriod]   = useState('daily');
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  const PERIODS = [
    { id: 'daily',   label: t('today')      },
    { id: 'weekly',  label: t('this_week')  },
    { id: 'monthly', label: t('this_month') },
  ];

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await axios.get(`/api/analytics/${period}`, { headers });
        setData(res.data);
      } catch (e) {
        setError(e.response?.data?.message || t('failed_to_load_analytics'));
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [period, token]);

  const summary        = data?.summary        || {};
  const topProducts    = data?.topProducts    || [];
  const salesDetails   = data?.salesDetails   || [];
  const dailyBreakdown = data?.dailyBreakdown || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t('analytics')}</h1>
        <p className="text-sm text-gray-500 mt-1">{t('platform_analytics_desc')}</p>
      </div>

      {/* Period Tabs */}
      <div className="flex gap-2 bg-white border border-gray-200 rounded-xl p-1 w-fit shadow-sm">
        {PERIODS.map(p => (
          <button
            key={p.id}
            onClick={() => setPeriod(p.id)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
              period === p.id
                ? 'bg-[#e13a37] text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">⚠️ {error}</div>}

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#e13a37]" />
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-3">
              <div className="bg-red-50 p-2.5 rounded-xl"><DollarSign size={20} className="text-[#e13a37]" /></div>
              <div><p className="text-xs font-medium text-gray-500">{t('revenue')}</p><p className="text-xl font-bold text-gray-900">{fmt(summary.totalRevenue)}</p></div>
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-3">
              <div className="bg-green-50 p-2.5 rounded-xl"><TrendingUp size={20} className="text-green-600" /></div>
              <div><p className="text-xs font-medium text-gray-500">{t('collected')}</p><p className="text-xl font-bold text-gray-900">{fmt(summary.totalCollected)}</p></div>
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-3">
              <div className="bg-amber-50 p-2.5 rounded-xl"><ShoppingCart size={20} className="text-amber-600" /></div>
              <div><p className="text-xs font-medium text-gray-500">{t('total_sales')}</p><p className="text-xl font-bold text-gray-900">{summary.totalSalesCount || 0}</p></div>
            </div>
            {summary.uniqueCustomerCount !== undefined && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-3">
                <div className="bg-blue-50 p-2.5 rounded-xl"><Users size={20} className="text-blue-600" /></div>
                <div><p className="text-xs font-medium text-gray-500">{t('customers')}</p><p className="text-xl font-bold text-gray-900">{summary.uniqueCustomerCount || 0}</p></div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Products */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-base font-bold text-gray-900 mb-4">{t('top_products')}</h3>
              {topProducts.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <Package size={36} className="mx-auto mb-2 opacity-20" />
                  <p className="text-sm">{t('no_product_data')}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {topProducts.map((p, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                      <div className="w-7 h-7 rounded-lg bg-red-50 text-[#e13a37] flex items-center justify-center text-xs font-bold flex-shrink-0">
                        #{i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{p.productDetails?.name || 'Unknown'}</p>
                        <p className="text-xs text-gray-500">{p.totalQtySold} {t('units_sold')} · {p.timesSold} {t('daily_transactions')}</p>
                      </div>
                      <span className="text-sm font-bold text-green-600 flex-shrink-0">{fmt(p.productRevenue)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Daily Breakdown (weekly only) or Recent Sales */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-base font-bold text-gray-900 mb-4">
                {period === 'weekly' ? t('daily_breakdown') : t('recent_sales')}
              </h3>
              {period === 'weekly' ? (
                dailyBreakdown.length === 0 ? (
                  <div className="text-center py-8 text-gray-400 text-sm">{t('no_data')}</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead>
                        <tr className="border-b border-gray-100">
                          <th className="pb-2 text-xs font-semibold text-gray-500 uppercase">{t('date')}</th>
                          <th className="pb-2 text-xs font-semibold text-gray-500 uppercase">{t('total_sales')}</th>
                          <th className="pb-2 text-xs font-semibold text-gray-500 uppercase">{t('revenue')}</th>
                          <th className="pb-2 text-xs font-semibold text-gray-500 uppercase">{t('collected')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {dailyBreakdown.map((d, i) => (
                          <tr key={i} className="hover:bg-gray-50">
                            <td className="py-2.5 font-medium text-gray-700">{d._id}</td>
                            <td className="py-2.5 text-gray-600">{d.salesCount}</td>
                            <td className="py-2.5 font-semibold text-gray-800">{fmt(d.dailyRevenue)}</td>
                            <td className="py-2.5 text-green-600 font-semibold">{fmt(d.dailyCollected)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              ) : (
                salesDetails.length === 0 ? (
                  <div className="text-center py-8 text-gray-400 text-sm">{t('no_sales_data')}</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead>
                        <tr className="border-b border-gray-100">
                          <th className="pb-2 text-xs font-semibold text-gray-500 uppercase">{t('receipt')}</th>
                          <th className="pb-2 text-xs font-semibold text-gray-500 uppercase">{t('total')}</th>
                          <th className="pb-2 text-xs font-semibold text-gray-500 uppercase">{t('paid')}</th>
                          <th className="pb-2 text-xs font-semibold text-gray-500 uppercase">{t('date')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {salesDetails.slice(0, 8).map((s, i) => (
                          <tr key={i} className="hover:bg-gray-50">
                            <td className="py-2.5 font-mono text-xs text-gray-500">{s.receipt_id?.slice(-8) || '—'}</td>
                            <td className="py-2.5 font-semibold text-gray-800">{fmt(s.total_amount)}</td>
                            <td className="py-2.5 text-green-600 font-semibold">{fmt(s.paid_amount)}</td>
                            <td className="py-2.5 text-gray-400 text-xs">{s.date}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

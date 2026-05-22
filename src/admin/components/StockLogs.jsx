import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { ClipboardList, RefreshCw, TrendingUp, TrendingDown, Search } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

const getCleanToken = () => {
  let token = localStorage.getItem('token') || localStorage.getItem('sa_token');
  if (token && token.startsWith('"') && token.endsWith('"')) token = token.slice(1, -1);
  return token;
};
const authHeader = () => ({ Authorization: `Bearer ${getCleanToken()}` });

export default function StockLogs() {
  const { t } = useTranslation();
  const [logs, setLogs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [search, setSearch]   = useState('');

  const REASON_MAP = {
    Restock:    { label: t('reason_restock'),    cls: 'bg-green-50 text-green-700 border-green-100',  icon: '+' },
    Correction: { label: t('reason_correction'), cls: 'bg-blue-50 text-blue-700 border-blue-100',    icon: '~' },
    Return:     { label: t('reason_return'),     cls: 'bg-amber-50 text-amber-700 border-amber-100', icon: '↩' },
    Sale:       { label: t('reason_sale'),       cls: 'bg-red-50 text-red-700 border-red-100',       icon: '−' },
  };

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('/api/inventory/logs', { headers: authHeader() });
      setLogs(res.data.data || []);
    } catch (e) {
      setError(e.response?.data?.message || t('failed_to_load_stock_history'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const filtered = logs.filter(l => {
    const q = search.toLowerCase();
    const reasonLabel = REASON_MAP[l.reason]?.label?.toLowerCase() || '';
    return (
      l.product_id?.name?.toLowerCase().includes(q) ||
      l.product_id?.category?.toLowerCase().includes(q) ||
      l.reason?.toLowerCase().includes(q) ||
      reasonLabel.includes(q)
    );
  });

  const totalRestocked = logs.filter(l => l.change > 0).reduce((s, l) => s + l.change, 0);
  const totalSold      = logs.filter(l => l.change < 0).reduce((s, l) => s + Math.abs(l.change), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t('stock_history')}</h1>
        <p className="text-sm text-gray-500 mt-1">{t('stock_history_desc')}</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-3">
          <div className="bg-red-50 p-2.5 rounded-xl"><ClipboardList size={20} className="text-[#e13a37]" /></div>
          <div><p className="text-xs font-medium text-gray-500">{t('total_log_entries')}</p><p className="text-xl font-bold text-gray-900">{logs.length}</p></div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-3">
          <div className="bg-green-50 p-2.5 rounded-xl"><TrendingUp size={20} className="text-green-600" /></div>
          <div><p className="text-xs font-medium text-gray-500">{t('total_units_restocked')}</p><p className="text-xl font-bold text-green-600">+{totalRestocked}</p></div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-3">
          <div className="bg-red-50 p-2.5 rounded-xl"><TrendingDown size={20} className="text-red-500" /></div>
          <div><p className="text-xs font-medium text-gray-500">{t('total_units_sold')}</p><p className="text-xl font-bold text-red-500">−{totalSold}</p></div>
        </div>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">⚠️ {error}</div>}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 p-4 border-b border-gray-100">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={`${t('search')} ${t('products')}...`}
              className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button onClick={fetchLogs} className="flex items-center gap-2 border border-gray-200 text-gray-600 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> {t('refresh')}
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#e13a37]" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-gray-50/50">
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('product')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('category')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('change')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('reason')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('stock_after')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('date')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(log => {
                  const rc = REASON_MAP[log.reason] || { label: log.reason, cls: 'bg-gray-50 text-gray-600 border-gray-100', icon: '?' };
                  return (
                    <tr key={log._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-semibold text-gray-900">{log.product_id?.name || '—'}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                          {log.product_id?.category || '—'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`font-bold text-base ${log.change > 0 ? 'text-green-600' : 'text-red-500'}`}>
                          {log.change > 0 ? `+${log.change}` : log.change}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${rc.cls}`}>
                          {rc.icon} {rc.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-700">{log.product_id?.stock ?? '—'}</td>
                      <td className="px-6 py-4 text-gray-400 text-xs">
                        {new Date(log.date || log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && !loading && (
                  <tr><td colSpan={6} className="px-6 py-16 text-center text-gray-400">
                    <ClipboardList size={40} className="mx-auto mb-3 opacity-20" />
                    <p>{search ? t('no_logs_match') : t('no_logs_yet')}</p>
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        {!loading && (
          <div className="px-6 py-3 border-t border-gray-100 text-xs text-gray-400">
            {t('showing_entries').replace('{count}', filtered.length).replace('{total}', logs.length)}
          </div>
        )}
      </div>
    </div>
  );
}

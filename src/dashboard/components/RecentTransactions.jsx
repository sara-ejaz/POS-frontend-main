import React from 'react';
import { MoreVertical } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

const RecentTransactions = ({ transactions }) => {
  const { t } = useTranslation();
  const exportToCSV = () => {
    if (!transactions || transactions.length === 0) {
      alert(t('no_transactions_export'));
      return;
    }

    const headers = [t('order_id'), t('total_items'), t('customer'), t('category'), t('price'), t('status'), t('date')];
    
    const rows = transactions.map(tx => {
      const orderId = tx.receipt_id || '';
      const itemsCount = tx.items ? tx.items.length : 0;
      const customer = t('walk_in');
      const category = t('mixed');
      const price = tx.total_amount ? tx.total_amount.toFixed(2) : '0.00';
      const status = t('completed');
      const date = tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : new Date().toLocaleDateString();
      
      return [orderId, itemsCount, customer, category, price, status, date].join(',');
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `recent_transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden mb-8">
      <div className="flex justify-between items-center p-6 border-b border-slate-50">
        <div>
          <h3 className="text-xl font-bold text-slate-800 leading-tight">{t('recent_transactions')}</h3>
          <p className="text-sm text-slate-500 mt-1">{t('realtime_purchase_logs')}</p>
        </div>
        <button 
          onClick={exportToCSV}
          className="text-sm font-semibold text-[#e13a37] hover:text-[#c62828] transition-colors"
        >
          {t('export_csv')}
        </button>
      </div>
      
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left min-w-800px">
          <thead>
            <tr className="border-b border-slate-100 text-xs text-slate-400 uppercase tracking-widest font-semibold bg-slate-50/50">
              <th className="px-6 py-4 font-semibold">Order ID</th>
              <th className="px-6 py-4 font-semibold">Items / SKU</th>
              <th className="px-6 py-4 font-semibold">Customer</th>
              <th className="px-6 py-4 font-semibold">Category</th>
              <th className="px-6 py-4 font-semibold">Price</th>
              <th className="px-6 py-4 font-semibold">Status</th>
              <th className="px-6 py-4 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {transactions.length === 0 && (
              <tr><td colSpan="7" className="text-center py-6 text-slate-400">{t('no_transactions_today')}</td></tr>
            )}
            {transactions.slice(0, 10).map((tx, index) => (
              <tr key={index} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4 font-bold text-sm text-slate-800">{tx.receipt_id}</td>
                <td className="px-6 py-4">
                  <div className="text-sm font-semibold text-slate-800">{tx.items.length} {t('items')}</div>
                  <div className="text-xs text-slate-400">{t('pos_entry')}</div>
                </td>
                <td className="px-6 py-4 text-sm text-slate-600 font-medium">{t('walk_in')}</td>
                <td className="px-6 py-4">
                  <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-semibold">
                    {t('mixed')}
                  </span>
                </td>
                <td className="px-6 py-4 font-bold text-sm text-slate-800">${tx.total_amount.toFixed(2)}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span className="text-xs font-bold text-emerald-500">
                      Completed
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors inline-block">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecentTransactions;

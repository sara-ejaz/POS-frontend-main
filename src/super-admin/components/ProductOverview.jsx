import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Search, Package, Plus, Pencil, Trash2, RefreshCw, PackagePlus, X, AlertTriangle } from 'lucide-react';
import ProductModal from '../../admin/components/ProductModal';
import { useTranslation } from '../../hooks/useTranslation';

const fmt = (n) => `$${(n || 0).toFixed(2)}`;

// ─── Restock Modal ─────────────────────────────────────────────────────────────
function RestockModal({ product, token, onClose, onSuccess }) {
  const { t } = useTranslation();
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('Restock');
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const qty = Number(amount);
    if (!qty || qty <= 0) { setError(t('enter_valid_qty')); return; }
    setLoading(true);
    setError('');
    try {
      await axios.put('/api/inventory/update', {
        items: [{ productId: product._id, restock: qty, reason }]
      }, { headers: { Authorization: `Bearer ${token}` } });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || t('stock_update_failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <PackagePlus size={18} className="text-[#e13a37]" /> {t('restock_product')}
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">{product.name}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-3 py-2 text-xs flex items-center gap-2">
              <AlertTriangle size={14} /> {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
              {t('quantity_to_add')} *
            </label>
            <input
              type="number"
              min="1"
              required
              autoFocus
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="e.g. 50"
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] focus:border-[#e13a37] transition-all"
            />
            <p className="text-xs text-gray-400 mt-1">{t('current_stock')}: <span className="font-semibold text-gray-700">{product.stock}</span></p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
              {t('reason')} *
            </label>
            <select
              value={reason}
              onChange={e => setReason(e.target.value)}
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all"
            >
              <option value="Restock">{t('restock_shipment')}</option>
              <option value="Correction">{t('correction_count')}</option>
              <option value="Return">{t('return_customer')}</option>
            </select>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-semibold hover:bg-gray-100 transition-all"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2.5 bg-[#e13a37] text-white rounded-xl text-sm font-semibold hover:bg-[#c92f2c] transition-all shadow-lg shadow-red-500/20 disabled:opacity-60"
            >
              {loading ? t('saving') : t('add_stock')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const StatusBadge = ({ stock, isActive }) => {
  const { t } = useTranslation();
  if (!isActive)
    return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-500 border border-gray-200"><span className="w-1.5 h-1.5 rounded-full bg-gray-400 inline-block"/>{t('inactive')}</span>;
  if (stock === 0)
    return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-600 border border-red-100"><span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block"/>{t('out_of_stock')}</span>;
  if (stock <= 10)
    return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-600 border border-amber-100"><span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block"/>{t('low_stock')}</span>;
  return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-50 text-green-600 border border-green-100"><span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block"/>{t('in_stock')}</span>;
};

export default function ProductOverview({ token }) {
  const { t } = useTranslation();
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [category, setCategory]   = useState('All');
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');
  const [modal, setModal]         = useState(null); // null | 'create' | product object
  const [restockProduct, setRestockProduct] = useState(null); // product being restocked
  const [refresh, setRefresh]     = useState(0);

  const headers = React.useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/products?limit=1000', { headers });
      setProducts(res.data.data || []);
    } catch (e) {
      setError(e.response?.data?.message || t('failed_to_load_products'));
    } finally {
      setLoading(false);
    }
  }, [headers, t]);

  useEffect(() => { fetchProducts(); }, [fetchProducts, refresh]);

  const handleDelete = async (p) => {
    if (!window.confirm(t('confirm_delete').replace('{name}', p.name))) return;
    try {
      await axios.delete(`/api/products/${p._id}`, { headers });
      setSuccess(t('product_deleted'));
      setRefresh(prev => prev + 1);
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) {
      setError(e.response?.data?.message || t('failed'));
    }
  };

  const categories = ['All', ...Array.from(new Set(products.map(p => p.category))).sort()];
  const filtered = products.filter(p => {
    const q = search.toLowerCase();
    const matchSearch   = !search   || p.name.toLowerCase().includes(q) || (p.sku||'').toLowerCase().includes(q);
    const matchCategory = category === 'All' || p.category === category;
    return matchSearch && matchCategory;
  });

  const outOfStockCount = products.filter(p => p.stock === 0).length;
  const lowStockCount   = products.filter(p => p.stock > 0 && p.stock <= 10).length;
  const inStockCount    = products.filter(p => p.stock > 10).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('products_overview')}</h1>
          <p className="text-sm text-gray-500 mt-1">{t('manage_global_inventory')}</p>
        </div>

      </div>

      {error   && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">⚠️ {error}</div>}
      {success && <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm">✅ {success}</div>}

      {/* Stock summary pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: t('total_products'),  value: products.length, cls: 'bg-white border-gray-100',      text: 'text-gray-900'  },
          { label: t('in_stock'),        value: inStockCount,    cls: 'bg-white border-gray-100',      text: 'text-green-600' },
          { label: t('low_stock'),       value: lowStockCount,   cls: 'bg-amber-50 border-amber-100',  text: 'text-amber-600' },
          { label: t('out_of_stock'),    value: outOfStockCount, cls: 'bg-red-50 border-red-100',      text: 'text-red-600'   },
        ].map(({ label, value, cls, text }) => (
          <div key={label} className={`${cls} rounded-2xl shadow-sm border p-5 text-center`}>
            <p className={`text-2xl font-bold ${text}`}>{value}</p>
            <p className="text-xs font-medium text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 p-4 border-b border-gray-100">
          <div className="relative flex-1 min-w-200px max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={`${t('search')} ${t('products')}...`}
              className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <select
            className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all"
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            {categories.map(c => (
              <option key={c} value={c}>
                {c === 'All' ? t('all') : (t(c.toLowerCase().replace(/\s+/g, '_')) || c)}
              </option>
            ))}
          </select>
          <button onClick={fetchProducts} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors ml-auto">
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#e13a37]" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-gray-50/50">
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('product')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">SKU</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('category')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('price')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('stock')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('status')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">{t('actions')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">{t('restock')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(p => (
                  <tr key={p._id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {p.image && p.image !== '/uploads/default.jpg' ? (
                          <img
                            src={p.image.startsWith('http') ? p.image : `http://localhost:8000${p.image}`}
                            alt={p.name}
                            className="w-9 h-9 rounded-lg object-cover shrink-0 border border-gray-100"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                            <Package size={16} className="text-gray-400" />
                          </div>
                        )}
                        <span className="font-semibold text-gray-900">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-400 text-xs font-mono">{p.sku || '—'}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                        {t(p.category.toLowerCase().replace(/\s+/g, '_')) || p.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-gray-800">{fmt(p.price)}</td>
                    <td className={`px-6 py-4 font-bold ${p.stock === 0 ? 'text-red-600' : p.stock <= 10 ? 'text-amber-600' : 'text-green-600'}`}>
                      {p.stock}
                    </td>
                    <td className="px-6 py-4"><StatusBadge stock={p.stock} isActive={p.isActive} /></td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => setModal({ ...p, id: p._id })} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><Pencil size={15} /></button>
                        <button onClick={() => handleDelete(p)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={15} /></button>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => setRestockProduct(p)}
                        title={t('add_stock')}
                        className="inline-flex items-center justify-center p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                      >
                        <PackagePlus size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-6 py-16 text-center text-gray-400">
                      <Package size={40} className="mx-auto mb-3 opacity-20" />
                      <p>{t('no_products_match')}</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <ProductModal
          product={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSuccess={() => { setModal(null); setRefresh(prev => prev + 1); setSuccess(modal === 'create' ? t('product_created') : t('product_updated')); setTimeout(() => setSuccess(''), 3000); }}
        />
      )}

      {restockProduct && (
        <RestockModal
          product={restockProduct}
          token={token}
          onClose={() => setRestockProduct(null)}
          onSuccess={() => {
            setRestockProduct(null);
            setRefresh(prev => prev + 1);
            setSuccess(t('stock_updated').replace('{name}', restockProduct.name));
            setTimeout(() => setSuccess(''), 3000);
          }}
        />
      )}
    </div>
  );
}

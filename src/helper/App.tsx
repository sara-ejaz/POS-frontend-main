import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Package, AlertTriangle, RefreshCw, LogOut,
  Search, TrendingUp, TrendingDown, ClipboardList,
  CheckCircle, XCircle, ChevronDown, Globe, Check
} from 'lucide-react';
import { useTranslation } from '../hooks/useTranslation';

const REASONS = ['Restock', 'Correction', 'Return'];

export default function HelperApp() {
  const { t, lang, changeLanguage } = useTranslation();
  const [showLang, setShowLang] = useState(false);
  const [token] = useState(localStorage.getItem('token'));
  const [user] = useState(() => {
    const u = localStorage.getItem('user');
    return u ? JSON.parse(u) : null;
  });

  const [view, setView] = useState<'inventory' | 'low-stock' | 'logs'>('inventory');

  // ── Inventory (products) ──
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loadingProducts, setLoadingProducts] = useState(false);

  // ── Restock form ──
  const [restockItems, setRestockItems] = useState<{ productId: string; restock: number; reason: string }[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // ── Low stock ──
  const [lowStock, setLowStock] = useState<any[]>([]);

  // ── Logs ──
  const [logs, setLogs] = useState<any[]>([]);

  const headers = { Authorization: `Bearer ${token}` };

  // Fetch products from staff endpoint (helper-authorized)
  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const res = await axios.get('/api/staff/products', { headers });
      const raw = res.data?.data ?? res.data?.products ?? res.data;
      setProducts(Array.isArray(raw) ? raw : []);
    } catch (e: any) {
      setErrorMsg(e.response?.data?.message || t('failed_to_load_products'));
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchLowStock = async () => {
    try {
      const res = await axios.get('/api/inventory/low-stock', { headers });
      setLowStock(res.data.data || []);
    } catch (e) {}
  };

  const fetchLogs = async () => {
    try {
      const res = await axios.get('/api/inventory/logs', { headers });
      setLogs(res.data.data || []);
    } catch (e) {}
  };

  useEffect(() => {
    fetchProducts();
    fetchLowStock();
  }, []);

  useEffect(() => {
    if (view === 'logs') fetchLogs();
  }, [view]);

  // Add a product to the restock queue
  const addToRestock = (product: any) => {
    if (restockItems.find(i => i.productId === product._id)) return;
    setRestockItems(prev => [...prev, { productId: product._id, restock: 1, reason: 'Restock' }]);
  };

  const updateRestockItem = (productId: string, field: 'restock' | 'reason', value: any) => {
    setRestockItems(prev => prev.map(i => i.productId === productId ? { ...i, [field]: value } : i));
  };

  const removeRestockItem = (productId: string) => {
    setRestockItems(prev => prev.filter(i => i.productId !== productId));
  };

  const handleSubmitRestock = async () => {
    if (restockItems.length === 0) return;
    setSubmitting(true);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      const payload = { items: restockItems };
      const res = await axios.put('/api/inventory/update', payload, { headers });
      setSuccessMsg(`✅ ${res.data.message}`);
      setRestockItems([]);
      fetchProducts();
      fetchLowStock();
    } catch (e: any) {
      setErrorMsg(e.response?.data?.message || t('restock_failed'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  const filtered = products.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.category?.toLowerCase().includes(search.toLowerCase())
  );

  const getProductName = (id: string) => {
    const p = products.find(p => p._id === id);
    return p?.name || id;
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Top Nav */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#e13a37] rounded-lg flex items-center justify-center">
              <Package className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-black text-slate-800 text-sm">FashionPOS</span>
              <span className="ml-2 text-xs font-bold text-[#e13a37] uppercase tracking-wider">{t('inventory')}</span>
            </div>
          </div>

          {/* Nav Tabs */}
          <nav className="flex items-center gap-1">
            {[
              { key: 'inventory', label: t('products_tab'), icon: Package },
              { key: 'low-stock', label: `${t('low_stock')}${lowStock.length > 0 ? ` (${lowStock.length})` : ''}`, icon: AlertTriangle },
              { key: 'logs', label: t('logs_tab'), icon: ClipboardList },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setView(tab.key as any)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  view === tab.key
                    ? 'bg-[#e13a37] text-white shadow-sm'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-slate-700">{user?.name || t('helper')}</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider">{t('inventory_staff')}</p>
            </div>

            {/* Language Switcher */}
            <div className="relative">
              <button
                onClick={() => setShowLang(!showLang)}
                className="p-2 text-slate-400 hover:text-[#e13a37] hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1"
                title={t('language')}
              >
                <Globe className="w-4 h-4" />
                <span className="text-[10px] font-bold uppercase">{lang}</span>
              </button>
              {showLang && (
                <div className="absolute right-0 mt-2 w-32 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-50 overflow-hidden">
                  {[
                    { code: 'en', label: 'English' },
                    { code: 'ur', label: 'اردو' },
                    { code: 'ar', label: 'العربية' }
                  ].map(l => (
                    <button
                      key={l.code}
                      onClick={() => { changeLanguage(l.code as any); setShowLang(false); }}
                      className="w-full px-3 py-2 text-left text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center justify-between"
                    >
                      {l.label}
                      {lang === l.code && <Check className="w-3 h-3 text-[#e13a37]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={handleLogout}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              title={t('logout')}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">

        {/* ── INVENTORY VIEW ── */}
        {view === 'inventory' && (
          <div className="space-y-6">
            {/* Restock Queue */}
            {restockItems.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b border-slate-100">
                  <h2 className="font-black text-slate-800 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-[#e13a37]" />
                    {t('restock_queue')} ({restockItems.length} {t('items')})
                  </h2>
                  <button
                    onClick={handleSubmitRestock}
                    disabled={submitting}
                    className="flex items-center gap-2 bg-[#e13a37] text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#c62828] transition-colors disabled:opacity-50"
                  >
                    {submitting ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <RefreshCw className="w-4 h-4" />
                    )}
                    {submitting ? t('submitting') : t('submit_restock')}
                  </button>
                </div>

                {successMsg && (
                  <div className="mx-4 mt-3 p-3 bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" /> {successMsg}
                  </div>
                )}
                {errorMsg && (
                  <div className="mx-4 mt-3 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl flex items-center gap-2">
                    <XCircle className="w-4 h-4" /> {errorMsg}
                  </div>
                )}

                <div className="p-4 space-y-2">
                  {restockItems.map(item => {
                    const product = products.find(p => p._id === item.productId);
                    return (
                      <div key={item.productId} className="flex items-center gap-3 bg-slate-50 rounded-xl p-3">
                        {product?.image && (
                          <img src={product.image} alt={product?.name} className="w-10 h-10 rounded-lg object-cover" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-slate-800 truncate">{product?.name || item.productId}</p>
                          <p className="text-xs text-slate-400">{t('current_stock')}: {product?.stock ?? '?'}</p>
                        </div>
                        {/* Qty */}
                        <input
                          type="number"
                          min={1}
                          value={item.restock}
                          onChange={e => updateRestockItem(item.productId, 'restock', parseInt(e.target.value) || 1)}
                          className="w-20 text-center px-2 py-1.5 border border-slate-200 rounded-lg text-sm font-bold focus:ring-2 focus:ring-[#e13a37]/20 focus:border-[#e13a37] outline-none"
                        />
                        {/* Reason */}
                        <div className="relative">
                          <select
                            value={item.reason}
                            onChange={e => updateRestockItem(item.productId, 'reason', e.target.value)}
                            className="appearance-none pl-3 pr-8 py-1.5 border border-slate-200 rounded-lg text-sm font-semibold bg-white focus:ring-2 focus:ring-[#e13a37]/20 focus:border-[#e13a37] outline-none"
                          >
                            <option value="Restock">{t('reason_restock')}</option>
                            <option value="Correction">{t('reason_correction')}</option>
                            <option value="Return">{t('reason_return')}</option>
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                        </div>
                        <button
                          onClick={() => removeRestockItem(item.productId)}
                          className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Product List */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b border-slate-100 gap-3 flex-wrap">
                <h2 className="font-black text-slate-800">{t('all_products')}</h2>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder={t('search_products')}
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      className="pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#e13a37]/20 focus:border-[#e13a37] outline-none w-56"
                    />
                  </div>
                  <button
                    onClick={fetchProducts}
                    className="p-2 text-slate-400 hover:text-[#e13a37] hover:bg-red-50 rounded-xl transition-colors"
                  >
                    <RefreshCw className={`w-4 h-4 ${loadingProducts ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {loadingProducts ? (
                <div className="flex items-center justify-center py-20 text-slate-400">
                  <div className="w-6 h-6 border-2 border-slate-200 border-t-[#e13a37] rounded-full animate-spin mr-3" />
                  {t('loading_products')}
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filtered.length === 0 && (
                    <div className="text-center py-12 text-slate-400 text-sm">{t('no_products_found')}</div>
                  )}
                  {filtered.map(product => {
                    const inQueue = restockItems.some(i => i.productId === product._id);
                    const isLow = product.stock < 10;
                    return (
                      <div key={product._id} className="flex items-center gap-4 px-4 py-3 hover:bg-slate-50 transition-colors">
                        <img
                          src={product.image || 'https://via.placeholder.com/48'}
                          alt={product.name}
                          className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-100"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-slate-800 truncate">{product.name}</p>
                            {isLow && (
                              <span className="shrink-0 text-[10px] font-black bg-red-100 text-red-600 px-2 py-0.5 rounded-full uppercase tracking-wider">
                                {t('low_stock')}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400">{t(product.category.toLowerCase().replace(/\s+/g, '_')) || product.category}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className={`text-sm font-black ${isLow ? 'text-red-500' : 'text-slate-700'}`}>
                            {product.stock} {t('units')}
                          </p>
                          <p className="text-xs text-slate-400">${product.price?.toFixed(2)}</p>
                        </div>
                        <button
                          onClick={() => addToRestock(product)}
                          disabled={inQueue}
                          className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                            inQueue
                              ? 'bg-green-100 text-green-600 cursor-default'
                              : 'bg-[#e13a37] text-white hover:bg-[#c62828]'
                          }`}
                        >
                          {inQueue ? `✓ ${t('in_queue')}` : `+ ${t('restock')}`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── LOW STOCK VIEW ── */}
        {view === 'low-stock' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-slate-100">
              <h2 className="font-black text-slate-800 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                {t('low_stock_alerts')}
                <span className="bg-red-100 text-red-600 text-xs font-black px-2 py-0.5 rounded-full">{lowStock.length}</span>
              </h2>
              <button onClick={fetchLowStock} className="p-2 text-slate-400 hover:text-[#e13a37] hover:bg-red-50 rounded-xl transition-colors">
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
            {lowStock.length === 0 ? (
              <div className="text-center py-16 text-slate-400">
                <CheckCircle className="w-10 h-10 mx-auto mb-2 text-green-400" />
                <p className="font-semibold">{t('all_products_well_stocked')}</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {lowStock.map(p => (
                  <div key={p._id} className="flex items-center gap-4 px-4 py-3">
                    <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center hrink-0">
                      <TrendingDown className="w-5 h-5 text-red-500" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-slate-800">{p.name}</p>
                      <p className="text-xs text-slate-400">{t(p.category.toLowerCase().replace(/\s+/g, '_')) || p.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-black text-red-500">{p.stock}</p>
                      <p className="text-[10px] text-slate-400 uppercase">{t('units_left')}</p>
                    </div>
                    <button
                      onClick={() => {
                        addToRestock(p);
                        setView('inventory');
                      }}
                      className="px-3 py-1.5 bg-[#e13a37] text-white rounded-xl text-xs font-bold hover:bg-[#c62828] transition-colors"
                    >
                      + {t('restock')}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── LOGS VIEW ── */}
        {view === 'logs' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-slate-100">
              <h2 className="font-black text-slate-800 flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-[#e13a37]" />
                {t('stock_history')}
              </h2>
              <button onClick={fetchLogs} className="p-2 text-slate-400 hover:text-[#e13a37] hover:bg-red-50 rounded-xl transition-colors">
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
            {logs.length === 0 ? (
              <div className="text-center py-16 text-slate-400 text-sm">{t('no_stock_logs')}</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {logs.slice(0, 100).map((log: any) => {
                  const isPositive = log.change > 0;
                  return (
                    <div key={log._id} className="flex items-center gap-4 px-4 py-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isPositive ? 'bg-green-100' : 'bg-red-100'
                      }`}>
                        {isPositive
                          ? <TrendingUp className="w-4 h-4 text-green-600" />
                          : <TrendingDown className="w-4 h-4 text-red-500" />
                        }
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-800 truncate">
                          {log.product_id?.name || getProductName(log.product_id)}
                        </p>
                        <p className="text-xs text-slate-400">{t(`reason_${log.reason.toLowerCase()}`) || log.reason} · {new Date(log.date || log.createdAt).toLocaleString()}</p>
                      </div>
                      <span className={`text-sm font-black shrink-0 ${isPositive ? 'text-green-600' : 'text-red-500'}`}>
                        {isPositive ? '+' : ''}{log.change}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

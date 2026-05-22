import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Search, UserPlus, Edit3, Trash2, RefreshCw, Users, X, Phone, CreditCard, Mail, MapPin, ChevronLeft, ChevronRight, ShieldAlert } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

// Reads from either 'sa_token' (Super Admin) or 'token' (Admin/Cashier)
const getCleanToken = () => {
  let token = localStorage.getItem('token') || localStorage.getItem('sa_token');
  if (token && token.startsWith('"') && token.endsWith('"')) {
    token = token.slice(1, -1);
  }
  return token;
};

// Detect if the ACTIVE session belongs to a super-admin.
const isSuperAdmin = () => {
  if (localStorage.getItem('token')) return false; 
  try {
    const sa = localStorage.getItem('sa_user');
    return sa ? JSON.parse(sa)?.role === 'super-admin' : false;
  } catch { return false; }
};

const authHeader = () => ({ Authorization: `Bearer ${getCleanToken()}` });
const fmt = (n) => `$${(n || 0).toFixed(2)}`;

// ─── Customer Modal ──────────────────────────────────────────────────────────
function CustomerModal({ customer, onClose, onSaved }) {
  const { t } = useTranslation();
  const isEdit = !!customer?._id;
  const [form, setForm] = useState({
    name: customer?.name || '',
    phone: customer?.phone || '',
    cnic: customer?.cnic || '',
    email: customer?.email || '',
    address: customer?.address || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (isEdit) {
        await axios.put(`/api/customers/${customer._id}`, form, { headers: authHeader() });
      } else {
        await axios.post('/api/customers/register', form, { headers: authHeader() });
      }
      onSaved();
    } catch (err) {
      if (err.response?.status === 401) {
        setError(t('session_expired'));
      } else {
        setError(err.response?.data?.message || t('failed_to_save_customer'));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-base font-bold text-gray-900">{isEdit ? t('edit_customer') : t('register_customer')}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="px-6 py-5 space-y-4">
            {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</div>}
            
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t('full_name')} *</label>
              <input required className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all" placeholder="E.g. Ali Hassan" value={form.name} onChange={e => set('name', e.target.value)} />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t('phone')} *</label>
                <input required className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all" placeholder="E.g. 03001234567" value={form.phone} onChange={e => set('phone', e.target.value)} />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t('cnic')} ({t('optional')})</label>
                <input className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all" placeholder="E.g. 3520012345678" value={form.cnic} onChange={e => set('cnic', e.target.value)} />
              </div>
            </div>
            
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t('email')} ({t('optional')})</label>
              <input type="email" className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all" placeholder="E.g. ali@email.com" value={form.email} onChange={e => set('email', e.target.value)} />
            </div>
            
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t('address')} ({t('optional')})</label>
              <input className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all" placeholder="E.g. 123 Main Street, City" value={form.address} onChange={e => set('address', e.target.value)} />
            </div>
            
          </div>
          <div className="flex gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50/50">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl font-semibold text-sm hover:bg-gray-100 transition-colors">{t('cancel')}</button>
            <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-[#e13a37] text-white rounded-xl font-semibold text-sm hover:bg-[#c92f2c] disabled:opacity-60 transition-colors">
              {saving ? t('saving') : isEdit ? t('save_changes') : t('register_customer')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Ledger Drawer ───────────────────────────────────────────────────────────
function LedgerDrawer({ customer, onClose }) {
  const { t } = useTranslation();
  const [ledger, setLedger] = useState(null);
  const [loading, setLoading] = useState(true);
  const [payment, setPayment] = useState('');
  const [payingId, setPayingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchLedger = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/ledger/customer/${customer._id}`, { headers: authHeader() });
      setLedger(res.data);
    } catch (e) {
      setError(e.response?.data?.message || t('failed_to_load_ledger'));
    } finally {
      setLoading(false);
    }
  }, [customer._id, t]);

  useEffect(() => { fetchLedger(); }, [fetchLedger]);

  const handlePayment = async (ledgerId) => {
    const amt = parseFloat(payment);
    if (!amt || amt <= 0) { setError(t('enter_valid_qty')); return; }
    setSaving(true);
    setError('');
    try {
      await axios.patch(`/api/ledger/update-payment/${ledgerId}`, { additionalPayment: amt }, { headers: authHeader() });
      setSuccess(t('payment_recorded'));
      setPayment('');
      setPayingId(null);
      fetchLedger();
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) {
      setError(e.response?.data?.message || t('failed'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-gray-100 overflow-hidden max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <div>
            <h3 className="text-base font-bold text-gray-900">{t('ledger')} — {customer.name}</h3>
            <p className="text-xs text-gray-500">{customer.phone}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16"><div className="animate-spin rounded-full h-7 w-7 border-b-2 border-[#e13a37]" /></div>
        ) : (
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            {error   && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</div>}
            {success && <div className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">{success}</div>}

            {/* Summary */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-red-50 border border-red-100 rounded-xl p-4 text-center">
                <p className="text-xs font-semibold text-red-400 uppercase tracking-wider">{t('total_outstanding')}</p>
                <p className="text-2xl font-bold text-red-600 mt-1">{fmt(ledger?.totalOutstanding)}</p>
              </div>
              <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 text-center">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('pending_entries')}</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{ledger?.pendingHistory?.length || 0}</p>
              </div>
            </div>

            {/* Ledger Entries */}
            {ledger?.history?.length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-sm">{t('no_ledger_entries')}</div>
            ) : (
              <div className="space-y-3">
                {ledger?.history?.map(entry => (
                  <div key={entry._id} className={`border rounded-xl p-4 ${entry.status === 'cleared' ? 'border-green-100 bg-green-50/30' : 'border-gray-100 bg-white'}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${entry.status === 'cleared' ? 'bg-green-100 text-green-700' : 'bg-amber-50 text-amber-600'}`}>
                            {entry.status === 'cleared' ? `✓ ${t('cleared')}` : `⏳ ${t('pending')}`}
                          </span>
                          <span className="text-xs text-gray-400">{new Date(entry.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="mt-2 grid grid-cols-3 gap-2 text-sm">
                          <div><p className="text-xs text-gray-400">{t('total')}</p><p className="font-semibold">{fmt(entry.totalAmount)}</p></div>
                          <div><p className="text-xs text-gray-400">{t('paid')}</p><p className="font-semibold text-green-600">{fmt(entry.paidAmount)}</p></div>
                          <div><p className="text-xs text-gray-400">{t('remaining')}</p><p className="font-semibold text-red-500">{fmt(entry.remainingBalance)}</p></div>
                        </div>
                        {entry.note && <p className="text-xs text-gray-400 mt-1">{t('reason')}: {entry.note}</p>}
                      </div>

                      {entry.status === 'pending' && (
                        <div className="flex-shrink-0">
                          {payingId === entry._id ? (
                            <div className="flex gap-2 items-center">
                              <input
                                type="number"
                                className="w-24 px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37]"
                                placeholder={t('amount')}
                                value={payment}
                                onChange={e => setPayment(e.target.value)}
                                autoFocus
                              />
                              <button onClick={() => handlePayment(entry._id)} disabled={saving} className="px-3 py-1.5 bg-[#e13a37] text-white rounded-lg text-xs font-semibold hover:bg-[#c92f2c] disabled:opacity-60">
                                {saving ? '...' : t('pay')}
                              </button>
                              <button onClick={() => setPayingId(null)} className="text-gray-400 hover:text-gray-600"><X size={14} /></button>
                            </div>
                          ) : (
                            <button onClick={() => { setPayingId(entry._id); setPayment(''); }} className="px-3 py-1.5 border border-[#e13a37] text-[#e13a37] rounded-lg text-xs font-semibold hover:bg-red-50 transition-colors">
                              {t('record_payment')}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function CustomerManagement() {
  const { t } = useTranslation();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [page, setPage]           = useState(1);
  const [total, setTotal]         = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');
  const [modal, setModal]         = useState(null);  // null | 'create' | customer object
  const [ledgerCustomer, setLedgerCustomer] = useState(null);
  const LIMIT = 10;

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/customers?page=${page}&limit=${LIMIT}`, { headers: authHeader() });
      setCustomers(res.data.data || []);
      setTotal(res.data.total || 0);
      setTotalPages(res.data.pagination?.totalPages || 1);
    } catch (e) {
      setError(e.response?.data?.message || t('failed_to_load_customers'));
    } finally {
      setLoading(false);
    }
  }, [page, t]);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  const flash = (msg, isError = false) => {
    if (isError) { setError(msg); setTimeout(() => setError(''), 4000); }
    else { setSuccess(msg); setTimeout(() => setSuccess(''), 3000); }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(t('confirm_delete').replace('{name}', c.name))) return;
    try {
      await axios.delete(`/api/customers/${c._id}`, { headers: authHeader() });
      flash(t('customer_deleted'));
      fetchCustomers();
    } catch (e) {
      flash(e.response?.data?.message || t('failed'), true);
    }
  };

  const filtered = customers.filter(c => {
    const q = search.toLowerCase();
    return c.name?.toLowerCase().includes(q) || c.phone?.includes(q) || c.cnic?.includes(q) || c.email?.toLowerCase().includes(q);
  });

  const superAdmin = isSuperAdmin();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('customers')}</h1>
          <p className="text-sm text-gray-500 mt-1">{t('customer_management_desc')}</p>
        </div>
        {!superAdmin ? (
          <button
            onClick={() => setModal('create')}
            className="flex items-center gap-2 bg-[#e13a37] text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow-[0_4px_12px_rgba(225,58,55,0.3)] hover:shadow-[0_6px_16px_rgba(225,58,55,0.4)] hover:-translate-y-0.5 transition-all"
          >
            <UserPlus size={18} />
            {t('add_customer')}
          </button>
        ) : (
          <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 px-4 py-2.5 rounded-xl text-xs font-semibold">
            <ShieldAlert size={15} />
            {t('view_only_sa')}
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-3">
          <div className="bg-red-50 p-2.5 rounded-xl"><Users size={20} className="text-[#e13a37]" /></div>
          <div><p className="text-xs font-medium text-gray-500">{t('total_customers')}</p><p className="text-xl font-bold text-gray-900">{total}</p></div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-3">
          <div className="bg-blue-50 p-2.5 rounded-xl"><CreditCard size={20} className="text-blue-600" /></div>
          <div><p className="text-xs font-medium text-gray-500">{t('regular')}</p><p className="text-xl font-bold text-gray-900">{customers.filter(c => c.type === 'regular').length}</p></div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-3">
          <div className="bg-gray-100 p-2.5 rounded-xl"><Users size={20} className="text-gray-500" /></div>
          <div><p className="text-xs font-medium text-gray-500">{t('walk_in')}</p><p className="text-xl font-bold text-gray-900">{customers.filter(c => c.type === 'irregular').length}</p></div>
        </div>
      </div>

      {error   && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">⚠️ {error}</div>}
      {success && <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm">✅ {success}</div>}

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 p-4 border-b border-gray-100">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder={`${t('search')}...`} className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button onClick={fetchCustomers} className="flex items-center gap-2 border border-gray-200 text-gray-600 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">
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
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('customer')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('phone')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('cnic')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('type')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('joined')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(c => (
                  <tr key={c._id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-[#e13a37] flex items-center justify-center text-white text-sm font-bold flex-shrink-0">{c.name?.charAt(0)?.toUpperCase()}</div>
                        <div>
                          <p className="font-semibold text-gray-900">{c.name}</p>
                          {c.email && <p className="text-xs text-gray-400">{c.email}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-500"><div className="flex items-center gap-1.5"><Phone size={12} className="text-gray-400" />{c.phone}</div></td>
                    <td className="px-6 py-4 text-gray-400 text-xs font-mono">{c.cnic || '—'}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${c.type === 'regular' ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'bg-gray-50 text-gray-600 border border-gray-200'}`}>
                        {c.type === 'regular' ? t('regular') : t('walk_in')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-400 text-xs">{new Date(c.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => setLedgerCustomer(c)} className="px-3 py-1.5 border border-blue-200 text-blue-600 rounded-lg text-xs font-semibold hover:bg-blue-50 transition-colors">{t('ledger')}</button>
                        {!superAdmin && (
                          <>
                            <button onClick={() => setModal(c)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><Edit3 size={15} /></button>
                            <button onClick={() => handleDelete(c)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={15} /></button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && !loading && (
                  <tr><td colSpan={6} className="px-6 py-16 text-center text-gray-400">
                    <Users size={40} className="mx-auto mb-3 opacity-20" />
                    <p>{search ? t('no_customers_match') : t('no_data')}</p>
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              {t('page_of').replace('{page}', page).replace('{totalPages}', totalPages)} · {total} {t('customers')}
            </p>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="p-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 transition-colors"><ChevronLeft size={16} /></button>
              <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="p-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 transition-colors"><ChevronRight size={16} /></button>
            </div>
          </div>
        )}
      </div>

      {modal && (
        <CustomerModal
          customer={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); flash(modal === 'create' ? t('customer_registered') : t('customer_updated')); fetchCustomers(); }}
        />
      )}
      {ledgerCustomer && <LedgerDrawer customer={ledgerCustomer} onClose={() => setLedgerCustomer(null)} />}
    </div>
  );
}

import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { UserPlus, Search, Trash2, RefreshCw, Users, X, Shield, Phone, AtSign } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

// ─── Shared helpers ──────────────────────────────────────────────────────────
const authHeader = (token) => ({ Authorization: `Bearer ${token}` });

// ─── Sub-role badge ───────────────────────────────────────────────────────────
const SubRoleBadge = ({ subRole }) => {
  const { t } = useTranslation();
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
      subRole === 'cashier'
        ? 'bg-blue-50 text-blue-600 border-blue-100'
        : 'bg-purple-50 text-purple-600 border-purple-100'
    }`}>
      <Shield size={10} />
      {subRole === 'cashier' ? t('cashier') : t('helper')}
    </span>
  );
};

// ─── Create Admin Modal ───────────────────────────────────────────────────────
function AdminModal({ token, onClose, onCreated }) {
  const { t } = useTranslation();
  const [form, setForm]     = useState({ name: '', username: '', email: '', password: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await axios.post('/api/super-admin/create-admin', form, { headers: authHeader(token) });
      onCreated();
    } catch (e) {
      setError(e.response?.data?.message || t('failed_to_create_admin'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-base font-bold text-gray-900">{t('create_new_admin')}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="px-6 py-5 space-y-4">
            {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</div>}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t('full_name')} *</label>
                <input required className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all" placeholder={t('full_name')} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t('username')} *</label>
                <input required className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all" placeholder={t('username')} value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t('email_address')}</label>
              <input type="email" className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all" placeholder={t('email_address')} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t('password')} *</label>
              <input required type="password" className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all" placeholder={t('create_strong_password')} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            </div>
          </div>
          <div className="flex gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50/50">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl font-semibold text-sm hover:bg-gray-100 transition-colors">{t('cancel')}</button>
            <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-[#e13a37] text-white rounded-xl font-semibold text-sm hover:bg-[#c92f2c] transition-colors disabled:opacity-60">
              {saving ? t('creating') : t('create_new_admin')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Create Cashier Modal ─────────────────────────────────────────────────────
function CashierModal({ token, onClose, onCreated }) {
  const { t } = useTranslation();
  const [form, setForm]     = useState({ name: '', username: '', phone: '', password: '', subRole: 'cashier' });
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await axios.post('/api/admin/staff', form, { headers: authHeader(token) });
      onCreated();
    } catch (e) {
      setError(e.response?.data?.message || t('failed_to_create_staff'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-base font-bold text-gray-900">{form.subRole === 'cashier' ? t('create_new_cashier') : t('add_staff')}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="px-6 py-5 space-y-4">
            {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</div>}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t('full_name')} *</label>
                <input required className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all" placeholder={t('full_name')} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t('username')} *</label>
                <input required className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all" placeholder={t('username')} value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t('phone')} *</label>
                <input required className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all" placeholder="+92 300 1234567" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t('role')}</label>
                <select className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all" value={form.subRole} onChange={e => setForm({ ...form, subRole: e.target.value })}>
                  <option value="cashier">{t('cashier')}</option>
                  <option value="helper">{t('helper')}</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t('password')} *</label>
              <input required type="password" className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all" placeholder={t('create_strong_password')} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            </div>
          </div>
          <div className="flex gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50/50">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl font-semibold text-sm hover:bg-gray-100 transition-colors">{t('cancel')}</button>
            <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-[#e13a37] text-white rounded-xl font-semibold text-sm hover:bg-[#c92f2c] transition-colors disabled:opacity-60">
              {saving ? t('creating') : `${t('add')} ${form.subRole === 'cashier' ? t('cashier') : t('helper')}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function AdminManagement({ token }) {
  const { t } = useTranslation();
  const [tab, setTab]             = useState('admins');   // 'admins' | 'cashiers'
  const [admins, setAdmins]       = useState([]);
  const [cashiers, setCashiers]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');
  const [search, setSearch]       = useState('');

  const headers = authHeader(token);

  const flash = (msg, isError = false) => {
    if (isError) { setError(msg); setTimeout(() => setError(''), 4000); }
    else          { setSuccess(msg); setTimeout(() => setSuccess(''), 3000); }
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const [adminsRes, staffRes] = await Promise.allSettled([
      axios.get('/api/super-admin/admins',   { headers }),
      axios.get('/api/admin/my-staff',       { headers }),
    ]);
    if (adminsRes.status === 'fulfilled') setAdmins(adminsRes.value.data || []);
    if (staffRes.status  === 'fulfilled') setCashiers(staffRes.value.data.staff || []);
    setLoading(false);
  }, [token]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const deleteAdmin = async (a) => {
    if (!window.confirm(t('remove_admin_confirm').replace('{name}', a.name))) return;
    try {
      await axios.delete(`/api/super-admin/delete-admin/${a._id}`, { headers });
      flash(t('admin_removed'));
      fetchAll();
    } catch (e) { flash(e.response?.data?.message || t('failed'), true); }
  };

  const deleteCashier = async (c) => {
    if (!window.confirm(t('remove_staff_confirm').replace('{name}', c.name))) return;
    try {
      await axios.delete(`/api/admin/staff/${c._id}`, { headers });
      flash(t('staff_removed'));
      fetchAll();
    } catch (e) { flash(e.response?.data?.message || t('failed'), true); }
  };

  const isAdminTab    = tab === 'admins';
  const currentList   = isAdminTab ? admins : cashiers;
  const filteredList  = currentList.filter(item => {
    const q = search.toLowerCase();
    return item.name?.toLowerCase().includes(q) ||
           item.username?.toLowerCase().includes(q) ||
           item.email?.toLowerCase().includes(q) ||
           item.phone?.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('user_management')}</h1>
          <p className="text-sm text-gray-500 mt-1">{t('manage_admins_desc')}</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-[#e13a37] text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow-[0_4px_12px_rgba(225,58,55,0.3)] hover:shadow-[0_6px_16px_rgba(225,58,55,0.4)] hover:-translate-y-0.5 transition-all"
        >
          <UserPlus size={18} />
          {isAdminTab ? t('add_admin') : t('add_cashier')}
        </button>
      </div>

      {error   && <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">⚠️ {error}</div>}
      {success && <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm">✅ {success}</div>}

      {/* Tabs */}
      <div className="flex gap-2 bg-white border border-gray-200 rounded-xl p-1 w-fit shadow-sm">
        {[
          { id: 'admins',    label: `${t('admins_tab')} (${admins.length})`   },
          { id: 'cashiers',  label: `${t('cashiers_tab')} (${cashiers.length})` },
        ].map(t_item => (
          <button
            key={t_item.id}
            onClick={() => { setTab(t_item.id); setSearch(''); }}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
              tab === t_item.id
                ? 'bg-[#e13a37] text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
            }`}
          >
            {t_item.label}
          </button>
        ))}
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        {/* Toolbar */}
        <div className="flex items-center gap-3 p-4 border-b border-gray-100">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={`${t('search')} ${isAdminTab ? t('admins_tab') : t('cashiers_tab')}...`}
              className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button onClick={fetchAll} className="flex items-center gap-2 border border-gray-200 text-gray-600 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            {t('refresh')}
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#e13a37]" />
          </div>
        ) : isAdminTab ? (
          /* ── Admins Table ── */
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-gray-50/50">
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('admin')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('username')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('email')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('joined')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredList.map(a => (
                  <tr key={a._id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-[#e13a37] flex items-center justify-center text-white text-sm font-bold shrink-0">
                          {a.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <span className="font-semibold text-gray-900">{a.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-500">@{a.username}</td>
                    <td className="px-6 py-4 text-gray-500">{a.email || '—'}</td>
                    <td className="px-6 py-4 text-gray-400 text-xs">{new Date(a.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => deleteAdmin(a)}
                        className="opacity-0 group-hover:opacity-100 inline-flex items-center gap-1.5 px-3 py-1.5 border border-red-200 text-red-500 rounded-lg text-xs font-semibold hover:bg-red-50 transition-all"
                      >
                        <Trash2 size={13} /> {t('remove')}
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredList.length === 0 && (
                  <tr><td colSpan={5} className="px-6 py-16 text-center text-gray-400">
                    <Users size={40} className="mx-auto mb-3 opacity-20" />
                    <p>{search ? t('no_admins_match') : `${t('no_admins_yet')} ${t('add_admin')}`}</p>
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          /* ── Cashiers Table ── */
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-gray-50/50">
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('name')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('username')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('phone')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('role')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('joined')}</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredList.map(c => (
                  <tr key={c._id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
                          {c.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <span className="font-semibold text-gray-900">{c.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-500">@{c.username}</td>
                    <td className="px-6 py-4 text-gray-500">
                      <div className="flex items-center gap-1.5"><Phone size={12} className="text-gray-400" />{c.phone || '—'}</div>
                    </td>
                    <td className="px-6 py-4"><SubRoleBadge subRole={c.subRole} /></td>
                    <td className="px-6 py-4 text-gray-400 text-xs">{new Date(c.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => deleteCashier(c)}
                        className="opacity-0 group-hover:opacity-100 inline-flex items-center gap-1.5 px-3 py-1.5 border border-red-200 text-red-500 rounded-lg text-xs font-semibold hover:bg-red-50 transition-all"
                      >
                        <Trash2 size={13} /> {t('remove')}
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredList.length === 0 && (
                  <tr><td colSpan={6} className="px-6 py-16 text-center text-gray-400">
                    <Users size={40} className="mx-auto mb-3 opacity-20" />
                    <p>{search ? t('no_cashiers_match') : `${t('no_admins_yet')} ${t('add_cashier')}`}</p>
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      {showModal && isAdminTab && (
        <AdminModal
          token={token}
          onClose={() => setShowModal(false)}
          onCreated={() => { setShowModal(false); flash(t('admin_created')); fetchAll(); }}
        />
      )}
      {showModal && !isAdminTab && (
        <CashierModal
          token={token}
          onClose={() => setShowModal(false)}
          onCreated={() => { setShowModal(false); flash(t('staff_created')); fetchAll(); }}
        />
      )}
    </div>
  );
}

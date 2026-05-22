import React, { useState, useEffect, useCallback } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  Phone, 
  Shield, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  Clock, 
  XCircle,
  RefreshCw
} from 'lucide-react';
import axios from 'axios';
import StaffModal from './StaffModal';
import { useTranslation } from '../../hooks/useTranslation';

// Helper: get auth token (works for both Admin and Super Admin contexts)
const getCleanToken = () => {
  let token = localStorage.getItem('token') || localStorage.getItem('sa_token');
  if (token && token.startsWith('"') && token.endsWith('"')) token = token.slice(1, -1);
  return token;
};
const getAuthHeaders = () => ({
  Authorization: `Bearer ${getCleanToken()}`
});

const SubRoleBadge = ({ subRole }) => {
  const { t } = useTranslation();
  const isHelper = subRole === 'helper';
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${isHelper ? 'bg-purple-50 text-purple-700' : 'bg-blue-50 text-blue-700'}`}>
      <Shield size={10} />
      {subRole === 'cashier' ? t('cashier') : t('helper')}
    </span>
  );
};

const StaffManagement = () => {
  const { t } = useTranslation();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);

  // Fetch staff from backend
  const fetchStaff = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('/api/admin/my-staff', { headers: getAuthHeaders() });
      setStaff(res.data.staff || []);
    } catch (err) {
      setError(err.response?.data?.message || t('failed_to_load_staff'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  const showSuccess = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(''), 3000);
  };

  // Create or update staff
  const handleSave = async (formData) => {
    setSaving(true);
    setError('');
    try {
      if (editingStaff && editingStaff._id) {
        // Update — only send fields that changed (password is optional)
        const updates = {
          name: formData.name,
          username: formData.username,
          phone: formData.phone,
          subRole: formData.subRole,
        };
        if (formData.password) updates.password = formData.password;
        await axios.put(`/api/admin/staff/${editingStaff._id}`, updates, { headers: getAuthHeaders() });
        showSuccess(t('staff_updated'));
      } else {
        // Create new staff — all fields required
        await axios.post('/api/admin/staff', {
          name: formData.name,
          username: formData.username,
          phone: formData.phone,
          password: formData.password,
          subRole: formData.subRole,
        }, { headers: getAuthHeaders() });
        showSuccess(t('staff_created'));
      }
      setIsModalOpen(false);
      setEditingStaff(null);
      fetchStaff();
    } catch (err) {
      setError(err.response?.data?.message || t('failed_to_save_staff'));
    } finally {
      setSaving(false);
    }
  };

  // Delete staff
  const handleDelete = async (member) => {
    if (!window.confirm(t('remove_staff_confirm')?.replace('{name}', member.name) || `Remove ${member.name} from your staff?`)) return;
    setError('');
    try {
      await axios.delete(`/api/admin/staff/${member._id}`, { headers: getAuthHeaders() });
      showSuccess(t('staff_removed'));
      fetchStaff();
    } catch (err) {
      setError(err.response?.data?.message || t('failed_to_delete_staff'));
    }
  };

  const filteredStaff = staff.filter(s => {
    const q = searchQuery.toLowerCase();
    return (
      s.name?.toLowerCase().includes(q) ||
      s.username?.toLowerCase().includes(q) ||
      s.phone?.toLowerCase().includes(q) ||
      s.subRole?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">{t('total_staff')}</p>
            <h3 className="text-2xl font-bold text-gray-900">{staff.length}</h3>
          </div>
          <div className="h-12 w-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
            <Users size={24} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">{t('cashiers_tab')}</p>
            <h3 className="text-2xl font-bold text-blue-600">{staff.filter(s => s.subRole === 'cashier').length}</h3>
          </div>
          <div className="h-12 w-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
            <CheckCircle2 size={24} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">{t('helper_tab') || 'Helpers'}</p>
            <h3 className="text-2xl font-bold text-purple-600">{staff.filter(s => s.subRole === 'helper').length}</h3>
          </div>
          <div className="h-12 w-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
            <Clock size={24} />
          </div>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError('')}><XCircle size={16} /></button>
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm">
          {success}
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder={t('search_staff_placeholder') || 'Search staff...'}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-[#e13a37]/20 focus:bg-white transition-all outline-none text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchStaff}
            className="flex items-center gap-2 border border-gray-200 text-gray-600 px-4 py-2.5 rounded-xl font-semibold hover:bg-gray-50 transition-all text-sm"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            {t('refresh')}
          </button>
          <button 
            onClick={() => {
              setEditingStaff({ subRole: 'helper' });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2.5 rounded-xl font-semibold hover:bg-gray-50 transition-all text-sm"
          >
            <UserPlus size={18} className="text-purple-500" />
            {t('add_helper') || 'Add Helper'}
          </button>
          <button 
            onClick={() => {
              setEditingStaff({ subRole: 'cashier' });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 bg-[#e13a37] text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-[#c92f2c] transition-all shadow-lg shadow-red-500/20 active:scale-95 text-sm"
          >
            <UserPlus size={18} />
            {t('add_cashier')}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-400">
            <RefreshCw size={32} className="mx-auto mb-3 animate-spin opacity-40" />
            <p>{t('loading_staff') || 'Loading staff...'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('full_name')}</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('username')}</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('role')}</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('phone')}</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredStaff.map((member) => (
                  <tr key={member._id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-[#e13a37] to-[#ff6b6b] flex items-center justify-center text-white font-bold text-sm shadow-inner">
                          {member.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <div className="text-sm font-bold text-gray-900">{member.name}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">@{member.username}</td>
                    <td className="px-6 py-4">
                      <SubRoleBadge subRole={member.subRole} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Phone size={12} />
                        {member.phone || '—'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => {
                            setEditingStaff(member);
                            setIsModalOpen(true);
                          }}
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          title="Edit staff"
                        >
                          <Edit3 size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(member)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          title="Remove staff"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredStaff.length === 0 && !loading && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center gap-2">
                        <Users size={48} className="text-gray-200" />
                        <p>{searchQuery ? t('no_staff_match') || 'No staff match your search.' : t('no_staff_yet_desc') || 'No staff yet. Click "Add Staff" to create the first one.'}</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <StaffModal 
          staff={editingStaff} 
          onClose={() => { setIsModalOpen(false); setEditingStaff(null); }} 
          onSave={handleSave}
          loading={saving}
        />
      )}
    </div>
  );
};

export default StaffManagement;

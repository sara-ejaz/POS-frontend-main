import React, { useState, useEffect } from 'react';
import { 
  X, 
  Save, 
  User, 
  Phone, 
  Shield, 
  Power,
  UserPlus,
  Edit3,
  Lock,
  AtSign
} from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

const StaffModal = ({ staff, onClose, onSave, loading }) => {
  const { t } = useTranslation();
  // isEditing only when staff has a real _id (edit), not when we pass a default {subRole}
  const isEditing = !!(staff?._id);

  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    subRole: staff?.subRole || 'cashier',  // pre-set when quick-create buttons pass {subRole}
  });

  useEffect(() => {
    if (staff) {
      setFormData({
        name: staff.name || '',
        username: staff.username || '',
        email: staff.email || '',
        phone: staff.phone || '',
        password: '',
        subRole: staff.subRole || 'cashier',
      });
    }
  }, [staff]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gray-50/50">
          <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            {isEditing ? <Edit3 size={20} className="text-[#e13a37]" /> : <UserPlus size={20} className="text-[#e13a37]" />}
            {isEditing ? `${t('edit')} ${formData.name}` : t('add_staff')}
          </h3>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <User size={14} className="text-gray-400" />
              {t('full_name')}
            </label>
            <input 
              required
              type="text" 
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#e13a37]/20 focus:border-[#e13a37] transition-all outline-none text-sm"
              placeholder="e.g. John Doe"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
          </div>

          {/* Username */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <AtSign size={14} className="text-gray-400" />
              {t('username')}
            </label>
            <input 
              required
              type="text" 
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#e13a37]/20 focus:border-[#e13a37] transition-all outline-none text-sm"
              placeholder="e.g. john_cashier"
              value={formData.username}
              onChange={(e) => setFormData({...formData, username: e.target.value})}
            />
          </div>

          {/* Phone & Email */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <Phone size={14} className="text-gray-400" />
                {t('phone_number')}
              </label>
              <input 
                required
                type="tel" 
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#e13a37]/20 focus:border-[#e13a37] transition-all outline-none text-sm"
                placeholder="+1 234 567..."
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <AtSign size={14} className="text-gray-400" />
                {t('email_address')}
              </label>
              <input 
                type="email" 
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#e13a37]/20 focus:border-[#e13a37] transition-all outline-none text-sm"
                placeholder="staff@example.com"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
          </div>

          {/* Role & Password */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <Shield size={14} className="text-gray-400" />
                {t('role')}
              </label>
              <select 
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#e13a37]/20 focus:border-[#e13a37] transition-all outline-none text-sm"
                value={formData.subRole}
                onChange={(e) => setFormData({...formData, subRole: e.target.value})}
              >
                <option value="cashier">{t('cashier')}</option>
                <option value="helper">{t('helper')}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <Lock size={14} className="text-gray-400" />
                {isEditing ? t('new_password') || 'New Password' : t('password')}
              </label>
              <input 
                required={!isEditing}
                type="password" 
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#e13a37]/20 focus:border-[#e13a37] transition-all outline-none text-sm"
                placeholder={isEditing ? 'Leave blank to keep' : 'Enter password'}
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
              />
            </div>
          </div>

          <div className="pt-2 flex gap-3">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 px-5 py-2.5 border border-gray-200 text-gray-600 rounded-xl font-semibold hover:bg-gray-50 transition-all text-sm"
            >
              {t('cancel')}
            </button>
            <button 
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 bg-[#e13a37] text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-[#c92f2c] transition-all shadow-lg shadow-red-500/20 text-sm disabled:opacity-60"
            >
              <Save size={18} />
              {loading ? t('saving') : t('save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StaffModal;

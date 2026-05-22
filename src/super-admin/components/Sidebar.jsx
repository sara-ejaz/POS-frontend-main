import React, { useState, useEffect, useRef } from 'react';
import { LayoutDashboard, Users, BarChart2, Package, LogOut, ClipboardList, UserCheck, Globe, ChevronDown } from 'lucide-react';
import { useStoreSettings } from '../../hooks/useStoreSettings';
import { useTranslation } from '../../hooks/useTranslation';

const NAV = [
  { id: 'dashboard',  icon: LayoutDashboard, labelKey: 'dashboard'         },
  { id: 'admins',     icon: Users,           labelKey: 'user_management'   },
  { id: 'analytics',  icon: BarChart2,       labelKey: 'analytics'         },
  { id: 'products',   icon: Package,         labelKey: 'products_overview' },
  { id: 'stock-logs', icon: ClipboardList,   labelKey: 'stock_logs'        },
];

export default function Sidebar({ currentView, setCurrentView, user, onLogout }) {
  const initial   = user?.name?.charAt(0)?.toUpperCase() || 'S';
  const { storeName } = useStoreSettings();
  const { t, lang, changeLanguage } = useTranslation();
  
  const [isLangOpen, setIsLangOpen] = useState(false);
  const langRef = useRef(null);

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'ur', name: 'اردو', flag: '🇵🇰' },
    { code: 'ar', name: 'العربية', flag: '🇸🇦' },
  ];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setIsLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <aside className="fixed top-0 left-0 bottom-0 w-64 bg-white border-r border-gray-200 flex flex-col z-20 font-sans">
      {/* Logo — identical to TopNav */}
      <div className="flex items-center gap-2 px-6 h-16 border-b border-gray-200 shrink-0">
        <div className="text-[#e13a37]">
          <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2Zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93Zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39Z" />
          </svg>
        </div>
        <div>
          <span className="font-extrabold text-lg text-gray-800 tracking-tight leading-none">{storeName || 'FashionPOS'}</span>
          <p className="text-[10px] font-semibold text-[#e13a37] uppercase tracking-widest leading-none mt-0.5">{t('super_admin')}</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV.map(({ id, icon: Icon, labelKey }) => {
          const active = currentView === id;
          return (
            <button
              key={id}
              onClick={() => setCurrentView(id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all text-left ${
                active
                  ? 'bg-red-50 text-[#e13a37] border border-red-100'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Icon
                size={18}
                className={active ? 'text-[#e13a37]' : 'text-gray-400'}
                strokeWidth={active ? 2.5 : 2}
              />
              {t(labelKey)}
            </button>
          );
        })}
      </nav>

      {/* Language Switcher */}
      <div className="px-3 pb-2" ref={langRef}>
        <div className="relative">
          <button
            onClick={() => setIsLangOpen(!isLangOpen)}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 transition-all border border-transparent hover:border-gray-200"
          >
            <div className="flex items-center gap-3">
              <Globe size={16} className="text-gray-400" />
              <span>{languages.find(l => l.code === lang)?.name}</span>
            </div>
            <ChevronDown size={14} className={`text-gray-400 transition-transform ${isLangOpen ? 'rotate-180' : ''}`} />
          </button>

          {isLangOpen && (
            <div className="absolute bottom-full left-0 w-full mb-1 bg-white border border-gray-100 rounded-xl shadow-xl overflow-hidden py-1 z-30 animation-fade-in-up">
              {languages.map((l) => (
                <button
                  key={l.code}
                  onClick={() => { changeLanguage(l.code); setIsLangOpen(false); }}
                  className={`w-full text-left px-4 py-2 text-xs flex items-center justify-between hover:bg-gray-50 transition-colors ${
                    lang === l.code ? 'text-[#e13a37] font-bold bg-red-50/50' : 'text-gray-600'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span>{l.flag}</span>
                    <span>{l.name}</span>
                  </div>
                  {lang === l.code && <div className="w-1.5 h-1.5 rounded-full bg-[#e13a37]" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer — user card + logout */}
      <div className="px-3 pb-4 pt-2 border-t border-gray-200 space-y-3 shrink-0">
        <div className="flex items-center gap-3 px-3 py-2 bg-gray-50 rounded-xl">
          <div className="h-8 w-8 rounded-full bg-[#e13a37] flex items-center justify-center text-white font-bold text-sm shrink-0">
            {initial}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">{user?.name || t('super_admin')}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email || 'super-admin'}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-red-500 border border-red-200 hover:bg-red-50 transition-all"
        >
          <LogOut size={16} />
          {t('sign_out')}
        </button>
      </div>
    </aside>
  );
}

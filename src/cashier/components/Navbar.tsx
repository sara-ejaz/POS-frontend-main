import { useState, useRef, useEffect } from 'react';
import { Search, LogOut, Globe, ChevronDown } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

interface NavbarProps {
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  setToken: (token: string | null) => void;
}

export default function Navbar({ searchQuery, setSearchQuery, setToken }: NavbarProps) {
  const { t, lang, changeLanguage } = useTranslation();
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  const userName = user?.name || t('staff_member') || 'Staff Member';
  const userRole = user?.subRole === 'cashier' ? t('cashier') : (t('staff') || 'Staff');

  const [isLangOpen, setIsLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'ur', name: 'اردو',    flag: '🇵🇰' },
    { code: 'ar', name: 'العربية', flag: '🇸🇦' },
  ];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setIsLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentLang = languages.find(l => l.code === lang) || languages[0];

  return (
    <header className="flex items-center justify-between px-6 py-3 bg-white border-b border-slate-200 shadow-sm z-10">
      {/* Left side: Logo */}
      <div className="flex items-center gap-2 text-[#e13a37]">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-6 h-6"
        >
          <path d="M20.38 3.46 16 2a8 8 0 0 1-8 8 3 3 0 0 0-3 3 5 5 0 0 0 5 5h12l1-9Z" />
          <path d="M16 18h.01" />
        </svg>
        <span className="text-xl font-bold text-slate-800 tracking-tight">FashionPOS</span>
      </div>

      {/* Center: Search */}
      <div className="flex-1 max-w-2xl px-8">
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#e13a37] transition-colors">
            <Search className="h-5 w-5" />
          </div>
          <input
            type="text"
            className="block w-full pl-11 pr-4 py-2.5 bg-slate-100 hover:bg-slate-200/50 border-none rounded-lg text-slate-700 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#e13a37]/20 focus:outline-[#e13a37] transition-all text-[15px]"
            placeholder={t('search_placeholder') || 'Search products, SKU or barcode...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Right side: Language + User & Actions */}
      <div className="flex items-center gap-4">

        {/* Language Switcher */}
        <div className="relative" ref={langRef}>
          <button
            onClick={() => setIsLangOpen(!isLangOpen)}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium text-slate-600 transition-colors"
            title="Change Language"
          >
            <Globe className="w-4 h-4 text-slate-400" />
            <span className="hidden sm:inline">{currentLang.flag} {currentLang.name}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isLangOpen ? 'rotate-180' : ''}`} />
          </button>

          {isLangOpen && (
            <div className="absolute right-0 top-full mt-2 w-44 bg-white rounded-xl shadow-xl border border-gray-100 py-1.5 z-50">
              {languages.map((l) => (
                <button
                  key={l.code}
                  onClick={() => { changeLanguage(l.code); setIsLangOpen(false); }}
                  className={`w-full text-left px-4 py-2.5 text-sm flex items-center justify-between transition-colors ${
                    lang === l.code
                      ? 'bg-red-50 text-[#e13a37] font-semibold'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base">{l.flag}</span>
                    <span>{l.name}</span>
                  </div>
                  {lang === l.code && <div className="w-1.5 h-1.5 rounded-full bg-[#e13a37]" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* User Info */}
        <div className="flex items-center gap-3 text-right">
          <div className="hidden md:block">
            <div className="text-sm font-semibold text-slate-800">{userName}</div>
            <div className="text-xs text-slate-500">{userRole} • {t('active_shift') || 'Active Shift'}</div>
          </div>
          <div className="h-10 w-10 relative rounded-full flex items-center justify-center bg-[#e13a37] text-white font-bold text-lg border-2 border-slate-100 shadow-sm">
            {(user?.name || 'S').charAt(0).toUpperCase()}
          </div>
        </div>

        {/* Logout */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
          <button
            onClick={() => {
              localStorage.removeItem('token');
              localStorage.removeItem('user');
              window.location.href = '/';
            }}
            className="flex items-center gap-2 px-3 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg text-sm font-medium transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden md:inline">{t('logout') || 'Logout'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

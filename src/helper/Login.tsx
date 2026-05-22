import { useState } from 'react';
import axios from 'axios';
import { Package, Globe, Check } from 'lucide-react';
import { useTranslation } from '../hooks/useTranslation';

interface Props {
  onLoginSuccess: () => void;
}

export default function HelperLogin({ onLoginSuccess }: Props) {
  const { t, lang, changeLanguage } = useTranslation();
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showLang, setShowLang] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/login', { loginIdentifier, password });
      const user = res.data.user;

      if (user.role !== 'staff' || user.subRole !== 'helper') {
        setError(t('access_denied_helper'));
        return;
      }

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(user));
      onLoginSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || t('invalid_credentials_helper'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4 font-sans relative">
      {/* Language Switcher */}
      <div className="absolute top-6 right-8 z-50">
        <button
          onClick={() => setShowLang(!showLang)}
          className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-lg border border-gray-100 hover:border-[#e13a37] transition-all group"
        >
          <Globe className="w-4 h-4 text-[#e13a37]" />
          <span className="text-sm font-bold text-gray-700">{lang === 'en' ? 'English' : lang === 'ur' ? 'اردو' : 'العربية'}</span>
        </button>

        {showLang && (
          <div className="absolute right-0 mt-2 w-40 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 overflow-hidden animate-in fade-in slide-in-from-top-2">
            {[
              { code: 'en', label: 'English' },
              { code: 'ur', label: 'اردو' },
              { code: 'ar', label: 'العربية' }
            ].map(l => (
              <button
                key={l.code}
                onClick={() => { changeLanguage(l.code as any); setShowLang(false); }}
                className="w-full px-4 py-2.5 text-left text-sm font-bold text-gray-700 hover:bg-gray-50 flex items-center justify-between"
              >
                {l.label}
                {lang === l.code && <Check className="w-4 h-4 text-[#e13a37]" />}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white flex flex-col md:flex-row w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl min-h-600px">

        {/* Left: Form */}
        <div className="w-full md:w-1/2 p-10 lg:p-16 flex flex-col justify-center">
          <div className="text-center mb-10">
            <h2 className="text-xs font-bold tracking-widest text-[#d33a38] uppercase mb-2">{t('inventory_portal')}</h2>
            <div className="flex items-center justify-center gap-2 text-[#d33a38] mb-2">
              <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2Zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93Zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39Z" />
              </svg>
              <h1 className="text-3xl font-extrabold tracking-tight text-gray-800">FashionPOS</h1>
            </div>
            <p className="text-sm text-gray-500 mt-5 leading-relaxed px-4">
              {t('helper_login_desc')}
            </p>
          </div>

          <form className="space-y-5 flex flex-col w-full max-w-sm mx-auto" onSubmit={handleSubmit}>
            {error && (
              <div className="text-sm text-center font-medium text-red-500 bg-red-50 py-2 px-3 rounded-lg">
                {error}
              </div>
            )}
            <input
              type="text"
              required
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#e13a37] text-sm font-medium transition-all"
               placeholder={t('Username')}
              value={loginIdentifier}
              onChange={e => setLoginIdentifier(e.target.value)}
            />
            <input
              type="password"
              required
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#e13a37] text-sm font-medium transition-all"
              placeholder={t('password')}
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#e13a37] text-white py-3.5 px-6 rounded-full font-bold text-sm shadow-[0_8px_15px_rgba(225,58,55,0.3)] hover:shadow-[0_12px_20px_rgba(225,58,55,0.4)] hover:-translate-y-0.5 transition-all outline-none mt-2 disabled:opacity-60"
            >
              {loading ? t('signing_dots') : t('enter_inventory_portal')}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-400">
            <p>{t('helper_credentials_desc')}</p>
          </div>
        </div>

        {/* Right: Visual */}
        <div className="hidden md:flex w-1/2 relative overflow-hidden items-center justify-center p-12 bg-slate-900">
          <div className="absolute inset-0 bg-linear-to-br from-slate-900 via-slate-800 to-[#e13a37]/30" />
          <div className="relative z-10 text-center text-white">
            <div className="flex justify-center mb-6">
              <div className="w-24 h-24 bg-[#e13a37]/20 border border-[#e13a37]/30 rounded-3xl flex items-center justify-center">
                <Package className="w-12 h-12 text-[#e13a37]" />
              </div>
            </div>
            <h2 className="text-4xl font-bold mb-4 tracking-[0.15em]">{t('inventory').toUpperCase()}</h2>
            <div className="w-16 h-1 bg-[#e13a37]/50 mx-auto mb-6 rounded" />
            <p className="text-slate-300 text-sm leading-relaxed max-w-sm mx-auto font-medium">
              {t('inventory_desc')}
            </p>
            <div className="mt-8 grid grid-cols-3 gap-4">
              {[t('restock'), t('low_stock'), t('history')].map(label => (
                <div key={label} className="bg-white/5 border border-white/10 rounded-xl p-3">
                  <p className="text-xs font-bold text-slate-300">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

import axios from 'axios';
import { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

const Login = ({ setToken }) => {
  const { t, lang, changeLanguage } = useTranslation();
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLangOpen, setIsLangOpen] = useState(false);
  const langRef = useRef(null);

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'ur', name: 'اردو',    flag: '🇵🇰' },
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

  const currentLang = languages.find(l => l.code === lang) || languages[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      // Backend supports email, username, or name as loginIdentifier
      const res = await axios.post('/api/auth/login', { loginIdentifier, password });
      const user = res.data.user;
      // Only admin and super-admin can access the admin portal
      if (user.role !== 'admin' && user.role !== 'super-admin') {
        setError(t('access_denied_admin') || 'Access denied. This portal is for Admins only.');
        return;
      }
      setToken(res.data.token);
      localStorage.setItem('token', res.data.token);
      if (user) {
        localStorage.setItem('user', JSON.stringify(user));
      }
    } catch (err) {
      setError(err.response?.data?.message || t('invalid_credentials_admin') || 'Invalid credentials. Contact your administrator.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4 font-sans">
      <div className="bg-white flex flex-col md:flex-row w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl min-h-[600px]">
        {/* Left Side: Actions */}
        <div className="w-full md:w-1/2 p-10 lg:p-16 flex flex-col justify-center relative">
          
          {/* Language Switcher */}
          <div className="absolute top-5 right-5" ref={langRef}>
            <button
              onClick={() => setIsLangOpen(!isLangOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-medium text-gray-600 transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-gray-400" />
              <span>{currentLang.flag} {currentLang.name}</span>
              <ChevronDown className={`w-3 h-3 text-gray-400 transition-transform ${isLangOpen ? 'rotate-180' : ''}`} />
            </button>

            {isLangOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-40 bg-white rounded-xl shadow-xl border border-gray-100 py-1.5 z-50">
                {languages.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => { changeLanguage(l.code); setIsLangOpen(false); }}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition-colors ${
                      lang === l.code
                        ? 'bg-red-50 text-[#e13a37] font-semibold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>{l.flag}</span>
                      <span>{l.name}</span>
                    </div>
                    {lang === l.code && <div className="w-1.5 h-1.5 rounded-full bg-[#e13a37]" />}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="text-center mb-10">
            <h2 className="text-xs font-bold tracking-widest text-[#d33a38] uppercase mb-2">{t('admin_portal')}</h2>
            <div className="flex items-center justify-center gap-2 text-[#d33a38] mb-2">
              <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2Zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93Zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39Z" />
              </svg>
              <h1 className="text-3xl font-extrabold tracking-tight text-gray-800">FashionPOS</h1>
            </div>
            <p className="text-sm text-gray-500 mt-5 leading-relaxed px-4">
               {t('admin_login_desc') || 'Sign in with your username or email to access the management dashboard.'}
            </p>
          </div>

          <form className="space-y-5 flex flex-col w-full max-w-sm mx-auto" onSubmit={handleSubmit}>
            {error && <div className={`text-sm text-center font-medium ${error.includes('denied') ? 'text-red-500 bg-red-50' : 'text-red-500 bg-red-50'} py-2 rounded-md`}>{error}</div>}
            <input
              type="text"
              required
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#e13a37] text-sm font-medium transition-all"
              placeholder={t('username_or_email') || 'Username or Email'}
              value={loginIdentifier}
              onChange={(e) => setLoginIdentifier(e.target.value)}
            />
            <input
              type="password"
              required
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#e13a37] text-sm font-medium transition-all"
              placeholder={t('password')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="submit"
              className="w-full bg-[#e13a37] text-white py-3.5 px-6 rounded-full font-bold text-sm shadow-[0_8px_15px_rgba(225,58,55,0.3)] hover:shadow-[0_12px_20px_rgba(225,58,55,0.4)] hover:-translate-y-0.5 transition-all outline-none mt-2"
            >
              {t('sign_in')}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-400">
            <p>{t('contact_sa_access') || 'Contact your Super Admin if you need access.'}</p>
          </div>
        </div>

        {/* Right Side: Visual */}
        <div className="hidden md:flex w-1/2 relative overflow-hidden items-center justify-center p-12">
          {/* Background Image */}
          <img 
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2000&auto=format&fit=crop" 
            alt="Retail Environment" 
            className="absolute inset-0 w-full h-full object-cover"
          />
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-tr from-[#d62828]/90 to-[#f77f00]/80 mix-blend-multiply"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#d62828]/90"></div>
          
          {/* Content overlay */}
          <div className="relative z-10 text-center text-white">
            <div className="flex justify-center mb-6">
              <svg className="w-20 h-20 opacity-100" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2Zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93Zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39Z" />
              </svg>
            </div>
            <h2 className="text-4xl font-bold mb-4 tracking-[0.15em] uppercase">{t('administrator')}</h2>
            <div className="w-16 h-1 bg-white/50 mx-auto mb-6 rounded"></div>
            <p className="text-red-50 text-sm leading-relaxed max-w-sm mx-auto font-medium opacity-90">
              {t('admin_visual_desc') || 'Manage inventory, oversee daily reports, and access elevated operational tools.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

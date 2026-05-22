import React, { useState, useEffect, useRef } from 'react';
import { Package, Menu, X, Globe, ChevronDown } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { useStoreSettings } from '../../hooks/useStoreSettings';

const TopNav = ({ currentView, setCurrentView }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { t, lang, changeLanguage } = useTranslation();
  const storeSettings = useStoreSettings();
  const storeName = storeSettings.storeName || 'FashionPOS';
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  const userName = user?.name || 'Admin';

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'ur', name: 'اردو', flag: '🇵🇰' },
    { code: 'ar', name: 'العربية', flag: '🇸🇦' },
  ];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsLangDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { name: t('dashboard'), view: 'dashboard',  active: currentView === 'dashboard' },
    { name: t('inventory'), view: 'inventory',  active: currentView === 'inventory' },
    { name: t('customers'), view: 'customers',  active: currentView === 'customers' },
    { name: t('stock_logs'), view: 'stock-logs', active: currentView === 'stock-logs' },
    { name: t('staff'),     view: 'staff',      active: currentView === 'staff' },
  ];

  return (
    <nav className="bg-white border-b border-gray-200 relative z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Left section: Logo */}
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center gap-2">
              <div className="text-[#e13a37] flex items-center justify-center">
                <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
                   <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2Zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93Zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39Z" />
                </svg>
              </div>
              <span className="font-extrabold text-2xl text-gray-800 tracking-tight">{storeName}</span>
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex ml-10 space-x-8">
              {navLinks.map((link) => (
                link.href ? (
                  <a
                    key={link.name}
                    href={link.href}
                    className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium h-16 transition-colors ${
                      link.active
                        ? 'border-[#e13a37] text-gray-900'
                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                    }`}
                  >
                    {link.name}
                  </a>
                ) : (
                  <button
                    key={link.name}
                    onClick={() => setCurrentView(link.view)}
                    className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium h-16 transition-colors ${
                      link.active
                        ? 'border-[#e13a37] text-gray-900'
                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                    }`}
                  >
                    {link.name}
                  </button>
                )
              ))}
            </div>
          </div>

          {/* Right section */}
          <div className="hidden md:flex items-center gap-4">
            {/* Language Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#e13a37] transition-colors"
              >
                <Globe className="h-4 w-4" />
                <span className="hidden sm:block">{languages.find(l => l.code === lang)?.flag}</span>
                <span className="hidden lg:block">{languages.find(l => l.code === lang)?.name}</span>
                <ChevronDown className="h-4 w-4" />
              </button>

              {isLangDropdownOpen && (
                <div className="absolute right-0 z-10 mt-2 w-48 bg-white border border-gray-200 rounded-md shadow-lg">
                  <div className="py-1">
                    {languages.map((language) => (
                      <button
                        key={language.code}
                        onClick={() => {
                          changeLanguage(language.code);
                          setIsLangDropdownOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 flex items-center gap-2 ${
                          lang === language.code ? 'bg-red-50 text-red-700' : 'text-gray-700'
                        }`}
                      >
                        <span>{language.flag}</span>
                        <span>{language.name}</span>
                        {lang === language.code && (
                          <span className="ml-auto text-red-600">✓</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 text-right mr-2 cursor-pointer">
              <div className="hidden md:block">
                <div className="text-sm font-semibold text-gray-900">{userName}</div>
                <div className="text-xs text-gray-500 flex justify-end">{t('admin_panel')}</div>
              </div>
              <div className="h-8 w-8 rounded-full bg-red-100 border border-gray-200 shadow-sm flex items-center justify-center overflow-hidden hover:ring-2 hover:ring-offset-2 hover:ring-[#e13a37] transition-all">
                 <div className="h-full w-full bg-[#e13a37] font-bold text-white flex items-center justify-center text-sm">{userName.charAt(0).toUpperCase()}</div>
              </div>
            </div>
            <button
               onClick={() => {
                 localStorage.removeItem('token');
                 window.location.href = '/';
               }}
               className="ml-4 px-3 py-1.5 border border-red-500 text-red-500 rounded-md hover:bg-red-50 text-sm font-medium transition-colors"
            >
              {t('logout')}
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#e13a37]"
            >
              <span className="sr-only">Open main menu</span>
              {isMenuOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white absolute w-full shadow-lg">
          <div className="pt-2 pb-3 space-y-1">
            {navLinks.map((link) => (
              link.href ? (
                <a
                  key={link.name}
                  href={link.href}
                  className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${
                    link.active
                      ? 'bg-red-50 border-[#e13a37] text-red-700'
                      : 'border-transparent text-gray-600 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-800'
                  }`}
                >
                  {link.name}
                </a>
              ) : (
                <button
                  key={link.name}
                  onClick={() => {
                    setCurrentView(link.view);
                    setIsMenuOpen(false);
                  }}
                  className={`block w-full text-left pl-3 pr-4 py-2 border-l-4 text-base font-medium ${
                    link.active
                      ? 'bg-red-50 border-[#e13a37] text-red-700'
                      : 'border-transparent text-gray-600 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-800'
                  }`}
                >
                  {link.name}
                </button>
              )
            ))}
          </div>

          {/* Mobile Language Selector */}
          <div className="border-t border-gray-200 pt-2 pb-3">
            <div className="px-3 py-2">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">{t('language')}</p>
              <div className="space-y-1">
                {languages.map((language) => (
                  <button
                    key={language.code}
                    onClick={() => {
                      changeLanguage(language.code);
                      setIsMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-sm rounded-md flex items-center gap-2 ${
                      lang === language.code
                        ? 'bg-red-50 text-red-700 border border-red-200'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <span>{language.flag}</span>
                    <span>{language.name}</span>
                    {lang === language.code && (
                      <span className="ml-auto text-red-600">✓</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

        </div>
      )}
    </nav>
  );
};

export default TopNav;

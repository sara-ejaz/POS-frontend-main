import React, { useState } from 'react';
import './super-admin.css';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import AdminManagement from './components/AdminManagement';
import Analytics from './components/Analytics';
import ProductOverview from './components/ProductOverview';
import StockLogs from '../admin/components/StockLogs';
import { useTranslation } from '../hooks/useTranslation';
import AIAgentChat from '../components/AIAgentChat';
function SuperAdminApp() {
  const { t } = useTranslation();
  const [token, setToken]       = useState(localStorage.getItem('sa_token'));
  const [currentView, setCurrentView] = useState('dashboard');

  const handleLogout = () => {
    localStorage.removeItem('sa_token');
    localStorage.removeItem('sa_user');
    setToken(null);
    setCurrentView('dashboard');
  };

  if (!token) return <Login setToken={setToken} />;

  const userStr = localStorage.getItem('sa_user');
  const user    = userStr ? JSON.parse(userStr) : null;

  if (!user || user.role !== 'super-admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50 font-sans">
        <div className="bg-white p-8 rounded-xl shadow-md text-center max-w-md">
          <h2 className="text-2xl font-bold text-red-600 mb-4">{t('access_denied')}</h2>
          <p className="text-gray-600 mb-6">{t('sa_only_access')}</p>
          <button
            onClick={handleLogout}
            className="bg-[#e13a37] text-white px-6 py-2 rounded-lg hover:bg-red-700 transition font-semibold"
          >
            {t('return_to_login')}
          </button>
        </div>
      </div>
    );
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':  return <Dashboard token={token} user={user} />;
      case 'admins':     return <AdminManagement token={token} />;
      case 'analytics':  return <Analytics token={token} />;
      case 'products':   return <ProductOverview token={token} />;
      case 'stock-logs': return <StockLogs />;
      default:           return <Dashboard token={token} user={user} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f4f6] font-sans">
      <Sidebar
        currentView={currentView}
        setCurrentView={setCurrentView}
        user={user}
        onLogout={handleLogout}
      />
      <main className="ml-64 flex-1 max-w-[calc(100%-256px)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {renderView()}
        </div>
      </main>
      
      <AIAgentChat token={token} />
    </div>
  );
}

export default SuperAdminApp;

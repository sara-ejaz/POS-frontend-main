import React, { useState, useEffect } from 'react';
import axios from 'axios';
import TopNav from '../admin/components/TopNav';
import StatCards from './components/StatCards';
import SalesChart from './components/SalesChart';
import InventoryAlerts from './components/InventoryAlerts';
import RecentTransactions from './components/RecentTransactions';
import StockLogs from './components/StockLogs';
import { useTranslation } from '../hooks/useTranslation';

function App() {
  const { t } = useTranslation();
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [dashboardData, setDashboardData] = useState(null);
  const [topSeller, setTopSeller] = useState(null);

  useEffect(() => {
    if (!token) return;
    const fetchDash = async () => {
      try {
        const res = await axios.get('/api/reports/daily', { headers: { Authorization: `Bearer ${token}` } });
        setDashboardData(res.data.data);
      } catch(e) { console.error(e); }
    };
    const fetchTop = async () => {
      try {
        const res = await axios.get('/api/reports/top-sellers', { headers: { Authorization: `Bearer ${token}` } });
        if(res.data.data && res.data.data.length > 0) setTopSeller(res.data.data[0]);
      } catch(e) { console.error(e); }
    };
    fetchDash();
    fetchTop();
    
    // Auto-refresh every 5 seconds for real-time updates
    const interval = setInterval(() => {
      fetchDash();
      fetchTop();
    }, 5000);
    
    return () => clearInterval(interval);
  }, [token]);

  if (!token) {
    return <div className="p-8 text-center text-lg text-slate-600">{t('please_login_admin')}</div>;
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-800 flex-col">
      <TopNav />
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            <StatCards data={dashboardData} topSeller={topSeller} />
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <SalesChart data={dashboardData} />
              </div>
              <div>
                <InventoryAlerts />
              </div>
            </div>
            
            <RecentTransactions transactions={dashboardData?.transactions || []} />
            
            <StockLogs />
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
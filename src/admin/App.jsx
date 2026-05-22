import React from 'react';
import TopNav from './components/TopNav';
import PageHeader from './components/PageHeader';
import Filters from './components/Filters';
import ProductTable from './components/ProductTable';
import Login from './components/Login';
import ProductModal from './components/ProductModal';
import StaffManagement from './components/StaffManagement';
import CustomerManagement from './components/CustomerManagement';
import StockLogs from './components/StockLogs';
import Dashboard from './components/Dashboard';
import { useState } from 'react';
import { useTranslation } from '../hooks/useTranslation';
import AIAgentChat from '../components/AIAgentChat';
// ─── Error Boundary ────────────────────────────────────────────────────────────
class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false, error: null }; }
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  componentDidCatch(error, info) { console.error('Admin panel error:', error, info); }
  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 m-4 text-center">
          <h3 className="text-lg font-bold text-red-700 mb-2">Something went wrong</h3>
          <p className="text-sm text-red-600 mb-4">{this.state.error?.message}</p>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            className="px-4 py-2 bg-[#e13a37] text-white rounded-xl text-sm font-semibold hover:bg-[#c92f2c]"
          >
            Retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  const { t } = useTranslation();
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [category, setCategory] = useState('All Products');
  const [search, setSearch] = useState('');
  const [stockStatus, setStockStatus] = useState('All Availability');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');

  if (!token) {
    return <Login setToken={setToken} />;
  }

  // Ensure only admins can access the admin portal AFTER logging in
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  if (!user || (user.role !== 'admin' && user.role !== 'super-admin')) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50 flex-col">
        <div className="bg-white p-8 rounded-xl shadow-md text-center max-w-md">
          <h2 className="text-2xl font-bold text-red-600 mb-4">{t('access_denied')}</h2>
          <p className="text-gray-600 mb-6">{t('admin_only_access') || 'You must be an Admin to access this module.'}</p>
          <button 
            onClick={() => {
              localStorage.removeItem('token');
              localStorage.removeItem('user');
              setToken(null);
              window.location.href = '/';
            }}
            className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition"
          >
            {t('return_to_portal') || 'Return to Portal'}
          </button>
        </div>
      </div>
    );
  }

  const handleAddProduct = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };


  return (
    <div className="min-h-screen bg-[#f3f4f6] flex flex-col font-sans">
      <TopNav currentView={currentView} setCurrentView={setCurrentView} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <ErrorBoundary key={currentView}>
        {currentView === 'dashboard' && <Dashboard />}
        {currentView === 'inventory' && (
          <>
            <PageHeader onAddClick={handleAddProduct} />

            <Filters 
              category={category} 
              setCategory={setCategory} 
              search={search} 
              setSearch={setSearch} 
              stockStatus={stockStatus}
              setStockStatus={setStockStatus}
            />

            <ProductTable 
              refreshTrigger={refreshTrigger}
              setRefreshTrigger={setRefreshTrigger}
              category={category} 
              search={search} 
              stockStatus={stockStatus}
              onEditClick={handleEditProduct} 
            />
          </>
        )}

        {currentView === 'staff'      && <StaffManagement />}
        {currentView === 'customers'  && <CustomerManagement />}
        {currentView === 'stock-logs' && <StockLogs />}
        </ErrorBoundary>
      </main>

      {isModalOpen && currentView === 'inventory' && (
        <ProductModal 
          product={editingProduct} 
          onClose={() => setIsModalOpen(false)} 
          onSuccess={() => {
            setIsModalOpen(false);
            setRefreshTrigger(prev => prev + 1);
          }} 
        />
      )}

      <AIAgentChat token={token} />
    </div>
  );
}

export default App;

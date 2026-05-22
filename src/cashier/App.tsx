import { useState } from 'react';
import Navbar from './components/Navbar';
import CategoryFilters from './components/CategoryFilters';
import ProductGrid from './components/ProductGrid';
import OrderPanel from './components/OrderPanel';
import Login from './components/Login';
import { useTranslation } from '../hooks/useTranslation';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  stockCount: number;
}


function App() {
  const { t } = useTranslation() as any;
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [activeCategory, setActiveCategory] = useState('All Items');
  const [searchQuery, setSearchQuery] = useState('');
  const [stockStatus, setStockStatus] = useState('All Availability');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [categories, setCategories] = useState<string[]>(['All Items']);
  const [receiptData, setReceiptData] = useState<any>(null);

  const handleAddToCart = (product: any) => {
    setCart(prev => {
      const exists = prev.find(item => item.id === product.id);
      if (exists) {
         if (exists.quantity >= product.stockCount) {
             return prev; // silently cap — cart item shows "Max stock reached"
         }
         return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  if (!token) {
    return <Login setToken={setToken} />;
  }

  const handleSaleComplete = (data?: any) => {
    setRefreshTrigger(prev => prev + 1);
    if (data) {
      setReceiptData(data);
      // Print is triggered manually by the cashier via the Print Receipt button
    }
  };

  if (receiptData) {
    const itemCount = receiptData.items.reduce((s: number, i: any) => s + i.quantity, 0);
    const isCredit = receiptData.change < 0 || receiptData.saleType === 'credit';
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-mono">
        <div className="bg-white max-w-sm w-full rounded-2xl shadow-xl overflow-hidden">
          {/* Receipt Header */}
          <div className="bg-[#e13a37] text-white text-center py-6 px-4">
            <h1 className="text-xl font-black tracking-widest">FASHIONPOS</h1>
            <p className="text-red-200 text-xs mt-1 tracking-wider uppercase">{t('receipt') || 'Sales Receipt'}</p>
          </div>

          <div className="p-6 space-y-4">
            {/* Meta */}
            <div className="flex justify-between text-xs text-slate-500 border-b border-dashed pb-3">
              <div>
                <p className="font-bold text-slate-700">{t('receipt') || 'Receipt'}</p>
                <p className="font-mono">{receiptData.receipt_id || 'N/A'}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-slate-700">{t('cashier') || 'Cashier'}</p>
                <p>{receiptData.cashier}</p>
              </div>
            </div>
            {/* Customer row */}
            <div className="flex justify-between text-xs text-slate-500 border-b border-dashed pb-3">
              <div>
                <p className="font-bold text-slate-700">{t('customer_label') || 'Customer'}</p>
                <p>{receiptData.customer || t('walk_in') || 'Walk-in'}</p>
              </div>
              {receiptData.customerPhone && (
                <div className="text-right">
                  <p className="font-bold text-slate-700">{t('phone') || 'Phone'}</p>
                  <p>{receiptData.customerPhone}</p>
                </div>
              )}
            </div>
            <div className="text-xs text-slate-400 text-center">{receiptData.timestamp}</div>

            {/* Items */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-100">
                <span className="flex-1">{t('item') || 'Item'}</span>
                <span className="w-10 text-center">{t('qty') || 'Qty'}</span>
                <span className="w-20 text-right">{t('price') || 'Price'}</span>
              </div>
              {receiptData.items.map((item: any, i: number) => (
                <div key={i} className="flex justify-between text-sm items-start">
                  <span className="flex-1 pr-2 text-slate-700 font-medium">{item.name}</span>
                  <span className="w-10 text-center text-slate-500">×{item.quantity}</span>
                  <span className="w-20 text-right font-semibold text-slate-800">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="border-t border-dashed pt-3 space-y-1.5">
              <div className="flex justify-between text-sm text-slate-500">
                <span>{t('subtotal') || 'Subtotal'} ({itemCount} {t('items') || 'items'})</span>
                <span>${receiptData.total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-slate-500">
                <span>{t('cash_received') || 'Cash Paid'}</span>
                <span>${receiptData.paid.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-black text-base border-t border-slate-200 pt-2 mt-1">
                {isCredit ? (
                  <>
                    <span className="text-slate-800">{t('remaining') || 'Remaining'}</span>
                    <span className="text-orange-600">${Math.abs(receiptData.change).toFixed(2)}</span>
                  </>
                ) : (
                  <>
                    <span className="text-slate-800">{t('change') || 'Change'}</span>
                    <span className="text-green-600">${receiptData.change.toFixed(2)}</span>
                  </>
                )}
              </div>
            </div>

            <p className="text-center text-xs italic text-slate-400 pt-2">Thank you for your purchase!</p>

            {/* Actions */}
            <div className="print:hidden flex gap-3 pt-2">
              <button
                onClick={() => window.print()}
                className="flex-1 bg-[#e13a37] text-white py-2.5 rounded-xl font-bold text-sm hover:bg-[#c62828] transition-colors"
              >
                {t('print_receipt') || 'Print Receipt'}
              </button>
              <button
                onClick={() => setReceiptData(null)}
                className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl font-bold text-sm hover:bg-slate-200 transition-colors"
              >
                {t('new_sale') || 'New Sale'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-slate-50 overflow-hidden font-sans">
      <Navbar searchQuery={searchQuery} setSearchQuery={setSearchQuery} setToken={setToken} />
      
      <div className="flex flex-1 overflow-hidden transition-all duration-300 relative">
        {/* Left Section - Main Product Area */}
        <div className="flex-1 flex flex-col w-full md:w-[70%] lg:w-[72%] border-r border-slate-200 bg-white">
          <CategoryFilters 
            activeCategory={activeCategory} 
            setActiveCategory={setActiveCategory} 
            stockStatus={stockStatus}
            setStockStatus={setStockStatus}
            categories={categories}
          />
          <ProductGrid 
            activeCategory={activeCategory}
            searchQuery={searchQuery}
            stockStatus={stockStatus}
            onAddToCart={handleAddToCart}
            refreshTrigger={refreshTrigger}
            onCategoriesLoaded={setCategories}
          />
        </div>

        {/* Right Section - Order Panel */}
        <OrderPanel 
          cart={cart} 
          setCart={setCart} 
          onSaleComplete={handleSaleComplete} 
        />
      </div>

   </div>
  );
}

export default App;

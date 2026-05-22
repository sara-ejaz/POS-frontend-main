import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  Trash2, Minus, Plus, Banknote, ArrowRight, ShoppingCart,
  AlertCircle, UserCheck, UserPlus, Search, X, ChevronRight
} from "lucide-react";
import type { CartItem } from '../App';
import { useTranslation } from '../../hooks/useTranslation';

interface OrderPanelProps {
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  onSaleComplete: (receiptData?: any) => void;
}

type Step = 'cart' | 'customer' | 'payment';

interface Customer { _id: string; name: string; phone: string; email?: string; }

// ─── Customer Step ─────────────────────────────────────────────────────────────
function CustomerStep({
  onSelect,
  onBack,
}: {
  onSelect: (c: Customer | null) => void;
  onBack: () => void;
}) {

  const { t } = useTranslation() as any;
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showRegister, setShowRegister] = useState(false);
  const [regForm, setRegForm] = useState({ name: '', phone: '', cnic: '' });
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Load customers with fallback strategy
  const loadCustomers = async () => {
    setLoading(true);
    setError('');
    try {
      // First try: Load my customers
      const res = await axios.get('/api/customers/my-customers?limit=10000', { headers });
      if (res.data?.data && res.data.data.length > 0) {
        setCustomers(res.data.data);
        setLoading(false);
        setTimeout(() => inputRef.current?.focus(), 100);
        return;
      }
      
      // Fallback: Load all customers if my-customers returns empty
      try {
        const allRes = await axios.get('/api/customers?limit=10000', { headers });
        setCustomers(allRes.data?.data || []);
        setLoading(false);
        setTimeout(() => inputRef.current?.focus(), 100);
      } catch {
        setError('Unable to load customer database');
        setLoading(false);
      }
    } catch (err: any) {
      console.error('Customer load error:', err);
      
      // Try fallback to all customers
      try {
        const allRes = await axios.get('/api/customers?limit=10000', { headers });
        setCustomers(allRes.data?.data || []);
        setError('');
        setLoading(false);
        setTimeout(() => inputRef.current?.focus(), 100);
      } catch (fallbackErr: any) {
        setError(`Failed to load customers: ${fallbackErr.response?.data?.message || fallbackErr.message}`);
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const filtered = query.trim()
    ? customers.filter(c =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.phone.includes(query) ||
      (c.cnic && c.cnic.includes(query))
    )
    : customers;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regForm.name.trim() || !regForm.phone.trim()) {
      setRegError(t('name_phone_required')); return;
    }
    if (!/^\d{11}$/.test(regForm.phone.trim())) {
      setRegError(t('phone_11_digits')); return;
    }
    setRegLoading(true); setRegError('');
    try {
      const payload: any = {
        name: regForm.name.trim(),
        phone: regForm.phone.trim(),
      };
      const trimmedCnic = regForm.cnic.trim();
      if (trimmedCnic) payload.cnic = trimmedCnic;
      const res = await axios.post('/api/customers/register', payload, { headers });
      const newCustomer: Customer = res.data?.customer || res.data;
      // Add new customer to list so they appear in search
      setCustomers(prev => [newCustomer, ...prev]);
      setRegForm({ name: '', phone: '', cnic: '' });
      onSelect(newCustomer);
    } catch (err: any) {
      setRegError(err.response?.data?.message || t('registration_failed'));
    } finally {
      setRegLoading(false);
    }
  };

  const handleWalkIn = async () => {
    const existing = customers.find(c =>
      c.name === t('walk_in') ||
      c.name.toLowerCase().includes('walk-in')
    );
    if (existing) { onSelect(existing); return; }
    setRegLoading(true);
    const dummyPhone = '00000000000';
    try {
      const res = await axios.post('/api/customers/register', {
        name: t('walk_in'),
        phone: dummyPhone,
      }, { headers });
      const walkInCustomer = res.data?.customer || res.data;
      setCustomers(prev => [walkInCustomer, ...prev]);
      onSelect(walkInCustomer);
    } catch (err: any) {
      if (err.response?.data?.message?.includes('Phone')) {
        const randomPhone = Math.floor(10000000000 + Math.random() * 90000000000).toString().substring(0, 11);
        try {
          const res = await axios.post('/api/customers/register', {
            name: t('walk_in'),
            phone: randomPhone,
          }, { headers });
          const walkInCustomer = res.data?.customer || res.data;
          setCustomers(prev => [walkInCustomer, ...prev]);
          onSelect(walkInCustomer);
        } catch {
          onSelect(null);
        }
      } else {
        onSelect(null);
      }
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <div className="flex flex-col w-full md:w-[30%] lg:w-[28%] bg-white shadow-[-4px_0_24px_-10px_rgba(0,0,0,0.1)]">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 flex items-center gap-3">
        <button
          onClick={onBack}
          className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors text-lg"
        >←</button>
        <div>
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
            <UserCheck className="w-4 h-4 text-[#e13a37]" /> {t('customer_label')}
          </h2>
          <p className="text-xs text-slate-400">{t('select_or_register_desc')}</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto flex flex-col">
        {!showRegister ? (
          <>
            {/* Search box */}
            <div className="p-3 border-b border-slate-100">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Search by phone, CNIC, or name..."
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all"
                />
                {query && (
                  <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Walk-in + Register buttons */}
            <div className="p-3 border-b border-slate-100 flex gap-2">
              <button
                onClick={handleWalkIn}
                disabled={regLoading}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 border-2 border-dashed border-slate-300 text-slate-500 rounded-xl text-xs font-semibold hover:border-[#e13a37] hover:text-[#e13a37] transition-all disabled:opacity-50"
              >
                {regLoading ? <span className="animate-pulse">…</span> : <><UserCheck className="w-3.5 h-3.5" /> {t('walk_in')}</>}
              </button>
              <button
                onClick={() => setShowRegister(true)}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-[#e13a37] text-white rounded-xl text-xs font-semibold hover:bg-[#c62828] transition-all"
              >
                <UserPlus className="w-3.5 h-3.5" /> {t('add_customer')}
              </button>
            </div>

            {/* Customer list */}
            {error && (
              <div className="mx-3 mt-3 bg-red-50 border border-red-200 rounded-xl px-3 py-2 text-xs flex items-start gap-2">
                <AlertCircle size={13} className="shrink-0 mt-0.5 text-red-700" />
                <div className="flex-1">
                  <p className="text-red-700 font-semibold">{error}</p>
                  <button
                    onClick={loadCustomers}
                    className="mt-2 text-red-600 hover:text-red-800 font-semibold underline"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center py-10">
                  <div className="w-5 h-5 border-2 border-[#e13a37] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : customers.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs px-4">
                  <p className="font-semibold mb-2">No customers found</p>
                  <p>Click "Add New Customer" to create one or "Walk-in" for quick transactions</p>
                </div>
              ) : filtered.length === 0 && query ? (
                <div className="text-center py-8 text-slate-400 text-xs px-4">
                  <p>No customers matching <span className="font-semibold">"{query}"</span></p>
                  <p className="mt-1 text-[11px]">Try searching by phone (03001234567), CNIC, or name</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-50">
                  {filtered.map(c => (
                    <button
                      key={c._id}
                      onClick={() => onSelect(c)}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 transition-colors text-left group"
                    >
                      <div className="w-8 h-8 rounded-full bg-red-50 text-[#e13a37] flex items-center justify-center text-sm font-bold shrink-0">
                        {c.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-800 truncate">{c.name}</p>
                        <p className="text-xs text-slate-400">{c.phone}</p>
                        {c.cnic && <p className="text-xs text-slate-300">CNIC: {c.cnic}</p>}
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#e13a37] transition-colors" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          /* ── Register New Customer ── */
          <form onSubmit={handleRegister} className="p-4 space-y-4 flex-1 flex flex-col">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">{t('register_customer')}</h3>
              <button type="button" onClick={() => { setShowRegister(false); setRegError(''); }} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {regError && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-3 py-2 text-xs flex items-center gap-2">
                <AlertCircle size={13} /> {regError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">{t('full_name')} *</label>
              <input
                required autoFocus
                type="text"
                placeholder={t('full_name')}
                value={regForm.name}
                onChange={e => setRegForm(f => ({ ...f, name: e.target.value }))}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">{t('phone')} *</label>
              <input
                required
                type="tel"
                placeholder="+92 300 1234567"
                value={regForm.phone}
                onChange={e => setRegForm(f => ({ ...f, phone: e.target.value }))}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">{t('cnic')} ({t('optional')})</label>
              <input
                type="text"
                placeholder="3520012345678"
                value={regForm.cnic}
                onChange={e => setRegForm(f => ({ ...f, cnic: e.target.value }))}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all"
              />
            </div>

            <div className="flex gap-3 mt-auto pt-2">
              <button
                type="button"
                onClick={() => { setShowRegister(false); setRegError(''); }}
                className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-all"
              >{t('cancel')}</button>
              <button
                type="submit"
                disabled={regLoading}
                className="flex-1 px-4 py-2.5 bg-[#e13a37] text-white rounded-xl text-sm font-semibold hover:bg-[#c62828] transition-all disabled:opacity-60"
              >{regLoading ? t('saving_dots') : t('register_and_select')}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

// ─── Main OrderPanel ────────────────────────────────────────────────────────────
export default function OrderPanel({ cart, setCart, onSaleComplete }: OrderPanelProps) {
  const { t } = useTranslation() as any;
  const [loading, setLoading] = useState(false);
  const [cashPaid, setCashPaid] = useState<string>('');
  const [step, setStep] = useState<Step>('cart');
  const [error, setError] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const paid = parseFloat(cashPaid) || 0;
  const change = paid - total;

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQ = item.quantity + delta;
        if (newQ > item.stockCount) return item;
        return { ...item, quantity: Math.max(1, newQ) };
      }
      return item;
    }));
  };

  const removeItem = (id: string) => setCart(prev => prev.filter(item => item.id !== id));

  const handleChargeCash = () => {
    if (cart.length === 0) return;
    setError('');
    setStep('customer');
  };

  const handleCustomerSelected = (c: Customer | null) => {
    setSelectedCustomer(c);
    setCashPaid('');
    setStep('payment');
  };

  const handleCompleteSale = async () => {
    // Check if credit sale (paid < total)
    const isPartialPayment = paid < total;
    const isWalkIn = selectedCustomer && (selectedCustomer.name === t('walk_in') || selectedCustomer.name.toLowerCase().includes('walk-in'));
    
    if (isPartialPayment && (!selectedCustomer?._id || isWalkIn)) {
      setError('Customer registration is required for credit sales. Walk-in customers cannot use ledger.');
      return;
    }

    setLoading(true); setError('');
    try {
      const token = localStorage.getItem('token');
      const remainingAmount = total - paid; // Will be 0 if full payment, positive if credit
      
      const payload: any = {
        products: cart.map(item => ({
          productId: item.id,
          quantity: item.quantity,
        })),
        totalAmount: total,
        paidAmount: paid,
        remainingAmount: Math.max(0, remainingAmount), // 0 if overpay or exact, otherwise remaining debt
      };
      if (selectedCustomer?._id) payload.customerId = selectedCustomer._id;

      const res = await axios.post('/api/sales', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;

      // Determine if this was a credit sale or full payment
      const saleType = isPartialPayment ? 'credit' : 'cash';
      const changeOrRemaining = isPartialPayment 
        ? remainingAmount 
        : (paid - total);

      const receiptData = {
        items: [...cart],
        total, paid,
        change: paid - total,
        saleType, // 'cash' or 'credit'
        receipt_id: res.data?.receipt_id || res.data?.sale?.receipt_id || `RCT-${Date.now()}`,
        timestamp: new Date().toLocaleString(),
        cashier: user?.name || t('cashier'),
        customer: selectedCustomer?.name || t('walk_in'),
        customerPhone: selectedCustomer?.phone || '',
      };

      setCart([]);
      setCashPaid('');
      setStep('cart');
      setSelectedCustomer(null);
      onSaleComplete(receiptData);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || t('failed');
      
      // Handle specific credit sale errors
      if (errorMsg.includes('Customer registration required')) {
        setError('Please select a registered customer for credit sales');
      } else if (errorMsg.includes('remaining balance')) {
        setError(errorMsg);
      } else {
        setError(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  if (step === 'customer') {
    return (
      <CustomerStep
        onSelect={handleCustomerSelected}
        onBack={() => setStep('cart')}
      />
    );
  }

  if (step === 'payment') {
    return (
<div className="flex flex-col w-full md:w-[30%] lg:w-[28%] bg-white shadow-[-4px_0_24px_-10px_rgba(0,0,0,0.1)] h-full overflow-hidden">
        <div className="p-3 sm:p-4 border-b border-slate-200 flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            onClick={() => { setStep('customer'); setCashPaid(''); setError(''); }}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors text-lg"
          >←</button>
          <div>
            <h2 className="text-base sm:text-sm font-bold text-slate-800">{t('cash_payment')}</h2>
            <p className="text-xs sm:text-xs text-slate-400">
              {selectedCustomer ? selectedCustomer.name : t('walk_in')} · {totalItems} {t('items')}
            </p>
          </div>
        </div>

        <div className="flex-1 flex flex-col p-2 sm:p-4 gap-2 sm:gap-4 overflow-y-auto">
          {selectedCustomer && (
            <div className="w-full flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-2 py-1 sm:px-3 sm:py-2">
              <UserCheck className="w-4 h-4 text-green-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-green-800 truncate">{selectedCustomer.name}</p>
                <p className="text-[10px] text-green-600">{selectedCustomer.phone}</p>
              </div>
            </div>
          )}

          <div className="text-center">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{t('total_bill')}</p>
          </div>

          {error && (
            <div className="w-full bg-red-50 border border-red-200 text-red-700 rounded-xl px-2 py-2 text-xs flex items-center gap-2">
              <AlertCircle size={14} className="shrink-0" /> {error}
            </div>
          )}

          <div className="w-full">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
              <Banknote className="inline w-4 h-4 mr-1" />{t('cash_received')}
            </label>
            <input
              type="number" step="0.01" min="0" autoFocus
              placeholder="Enter cash amount..."
              value={cashPaid}
              onChange={e => { setCashPaid(e.target.value); setError(''); }}
              className="w-full text-lg sm:text-xl font-bold px-3 py-2 sm:py-2 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-[#e13a37] focus:ring-2 focus:ring-[#e13a37]/20 outline-none transition-all text-center"
              onKeyDown={e => e.key === 'Enter' && handleCompleteSale()}
            />
          </div>

          {paid > 0 && (
            <div className="w-full rounded-xl bg-slate-50 border border-slate-200 p-2 sm:p-3 space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600">Total Bill:</span>
                <span className="font-bold text-slate-800">${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600">Cash Entered:</span>
                <span className="font-bold text-slate-800">${paid.toFixed(2)}</span>
              </div>
              <div className="h-px bg-slate-300" />
              <div className="flex justify-between text-sm">
                <span className={`font-bold ${change >= 0 ? 'text-green-600' : 'text-orange-600'}`}>
                  {change >= 0 ? 'Change to Return:' : 'Remaining (to Ledger):'}
                </span>
                <span className={`font-black text-lg ${change >= 0 ? 'text-green-600' : 'text-orange-600'}`}>
                  ${Math.abs(change).toFixed(2)}
                </span>
              </div>
            </div>
          )}

          <div className="w-full grid grid-cols-3 gap-1 sm:gap-2 mt-2">
            {[
              Math.ceil(total),
              Math.ceil(total / 10) * 10 + (Math.ceil(total / 10) * 10 === Math.ceil(total) ? 10 : 0),
              Math.ceil(total / 50) * 50 + (Math.ceil(total / 50) * 50 === Math.ceil(total) ? 50 : 0)
            ].filter((v, i, a) => a.indexOf(v) === i && v > 0).map(amt => (
              <button
                key={amt}
                onClick={() => { setCashPaid(amt.toString()); setError(''); }}
                className={`py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold border-2 transition-all ${parseFloat(cashPaid) === amt
                  ? 'bg-[#e13a37] text-white border-[#e13a37]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#e13a37] hover:text-[#e13a37]'
                  }`}
              >${amt}</button>
            ))}
          </div>

          {paid > 0 && change >= 0 ? (
            <div className="w-full space-y-2">
              <div className="w-full rounded-xl p-2 sm:p-3 text-center bg-green-50 border-2 border-green-300">
                <p className="text-xs font-bold uppercase tracking-wider text-green-700 mb-0.5">{t('change_to_return')}</p>
                <p className="text-xl sm:text-2xl font-black text-green-600">${change.toFixed(2)}</p>
              </div>
              <button
                onClick={handleCompleteSale} disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-2.5 sm:py-3 bg-[#e13a37] hover:bg-[#c62828] disabled:opacity-60 text-white rounded-xl font-black text-sm transition-all shadow-[0_8px_20px_rgba(225,58,55,0.35)] hover:-translate-y-0.5 active:scale-95 mt-auto shrink-0"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    {t('processing_dots')}
                  </span>
                ) : (
                  <><Banknote className="w-5 h-5" />{t('complete_sale_print')}<ArrowRight className="w-5 h-5" /></>
                )}
              </button>
            </div>
          ) : paid > 0 && change < 0 ? (
            <div className="w-full space-y-2 sm:space-y-3">
              {(!selectedCustomer || selectedCustomer.name === t('walk_in') || selectedCustomer.name.toLowerCase().includes('walk-in')) ? (
                <div className="w-full rounded-2xl p-2 sm:p-4 text-center bg-orange-50 border-2 border-orange-200">
                  <AlertCircle className="w-6 h-6 text-orange-600 mx-auto mb-2" />
                  <p className="text-xs font-bold text-orange-700 mb-1">Credit Sale Blocked</p>
                  <p className="text-xs sm:text-sm text-orange-600 mb-2 sm:mb-3">
                    Registered customer selection is required for credit sales. Walk-in customers cannot use ledger.
                  </p>
                  <button
                    onClick={() => { setStep('customer'); setCashPaid(''); setError(''); }}
                    className="w-full py-2 sm:py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-semibold text-xs sm:text-sm transition-all shrink-0"
                  >
                    Select/Register Customer
                  </button>
                </div>
              ) : (
                <>
                  <div className="w-full rounded-2xl p-2 sm:p-4 bg-yellow-50 border-2 border-yellow-300">
                    <div className="flex items-start gap-2 mb-2 sm:mb-3">
                      <AlertCircle className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
                      <div className="text-left">
                        <p className="text-xs font-bold uppercase tracking-wider text-yellow-700 mb-1">Credit Sale</p>
                        <p className="text-xs sm:text-sm text-yellow-700">
                          The remaining amount will be added to {selectedCustomer.name}'s account as pending payment
                        </p>
                      </div>
                    </div>
                    <div className="space-y-1.5 bg-white rounded-lg p-2 sm:p-2.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-600">Total Bill:</span>
                        <span className="font-bold text-slate-800">${total.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-600">Cash Paid:</span>
                        <span className="font-bold text-slate-800">${paid.toFixed(2)}</span>
                      </div>
                      <div className="h-px bg-slate-200 my-1" />
                      <div className="flex justify-between text-xs sm:text-sm">
                        <span className="font-bold text-red-600">Remaining (to Ledger):</span>
                        <span className="font-black text-red-600">${Math.abs(change).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={handleCompleteSale} disabled={loading}
                    className="w-full flex items-center justify-center gap-2 py-2.5 sm:py-3 bg-yellow-600 hover:bg-yellow-700 disabled:opacity-60 text-white rounded-xl font-black text-sm transition-all shadow-[0_8px_20px_rgba(202,138,4,0.35)] hover:-translate-y-0.5 active:scale-95 mt-auto shrink-0"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        {t('processing_dots')}
                      </span>
                    ) : (
                      <><Banknote className="w-5 h-5" /> Save as Credit Sale <ArrowRight className="w-5 h-5" /></>
                    )}
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="w-full rounded-2xl p-2 sm:p-4 text-center bg-slate-50 border-2 border-dashed border-slate-200">
              <p className="text-xs text-slate-400 font-medium">{t('enter_cash_desc')}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full md:w-[30%] lg:w-[28%] bg-white shadow-[-4px_0_24px_-10px_rgba(0,0,0,0.1)]">
      <div className="p-4 border-b border-slate-200 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-[#e13a37]" />{t('current_order')}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">{totalItems} {t('items')}</p>
        </div>
        {cart.length > 0 && (
          <button onClick={() => setCart([])} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-300 gap-3 py-16">
            <ShoppingCart className="w-12 h-12" />
            <p className="text-sm font-medium">{t('cart_is_empty')}</p>
            <p className="text-xs text-center px-4">{t('select_products_desc')}</p>
          </div>
        ) : (
          cart.map((item) => (
            <div key={item.id} className="flex items-center gap-3 bg-slate-50 rounded-xl p-2.5 group">
              <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover shrink-0 border border-slate-200" />
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-bold text-slate-800 truncate">{item.name}</h4>
                <p className="text-xs font-semibold text-[#e13a37]">${(item.price * item.quantity).toFixed(2)}</p>
                {item.quantity >= item.stockCount && (
                  <p className="text-[10px] text-amber-600 font-medium">{t('max_stock_reached')}</p>
                )}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => item.quantity === 1 ? removeItem(item.id) : updateQuantity(item.id, -1)}
                  className="w-6 h-6 bg-white border border-slate-200 rounded-md flex items-center justify-center text-slate-500 hover:bg-red-50 hover:text-red-500 hover:border-red-200 transition-colors"
                ><Minus className="w-3 h-3" /></button>
                <span className="w-6 text-center text-xs font-bold text-slate-700">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.id, 1)}
                  disabled={item.quantity >= item.stockCount}
                  className="w-6 h-6 bg-white border border-slate-200 rounded-md flex items-center justify-center text-slate-500 hover:bg-green-50 hover:text-green-500 hover:border-green-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                ><Plus className="w-3 h-3" /></button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="border-t border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500">{totalItems} {t('items')}</span>
          <div className="text-right">
            <p className="text-xs text-slate-400">{t('total')}</p>
            <p className="text-2xl font-black text-slate-900">${total.toFixed(2)}</p>
          </div>
        </div>
        <button
          onClick={handleChargeCash} disabled={cart.length === 0}
          className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#e13a37] hover:bg-[#c62828] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-2xl font-bold text-sm transition-all shadow-[0_6px_16px_rgba(225,58,55,0.3)] hover:shadow-[0_10px_24px_rgba(225,58,55,0.4)] hover:-translate-y-0.5"
        >
          <Banknote className="w-4 h-4" />{t('charge')} ${total.toFixed(2)}
        </button>
      </div>
    </div>
  );
}

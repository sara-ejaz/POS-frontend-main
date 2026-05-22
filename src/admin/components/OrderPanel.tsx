import { useState } from 'react';
import axios from 'axios';
import { Trash2, Minus, Plus, Banknote, CreditCard, ArrowRight } from "lucide-react";
import type { CartItem } from '../App';

interface OrderPanelProps {
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  onSaleComplete: () => void;
}

export default function OrderPanel({ cart, setCart, onSaleComplete }: OrderPanelProps) {
  const [loading, setLoading] = useState(false);

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const total = subtotal;
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQ = item.quantity + delta;
        if (newQ > item.stockCount) {
            alert(`Cannot exceed stock limit of ${item.stockCount}`);
            return item;
        }
        return { ...item, quantity: Math.max(1, newQ) };
      }
      return item;
    }));
  };

  const removeItem = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const handleSale = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const payload = {
        items: cart.map(item => ({
          productId: item.id,
          quantity: item.quantity
        }))
      };
      await axios.post('/api/sales', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Sale completed successfully!');
      setCart([]);
      onSaleComplete();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Sale failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col w-full md:w-[30%] lg:w-[28%] bg-white h-[500px] relative z-20 shadow-[-4px_0_24px_-10px_rgba(0,0,0,0.1)]">
      
      {/* Header */}
      <div className="p-3 border-b border-slate-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-800 tracking-tight">
              Current Order
            </h2>
            <div className="text-slate-500 text-xs mt-0.5 font-medium">
              New Output
            </div>
          </div>

          <button onClick={() => setCart([])} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Cart Items */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {cart.length === 0 && <div className="text-sm text-slate-400 text-center mt-10">Empty Cart</div>}
        {cart.map((item) => (
          <div key={item.id} className="flex gap-3">
            <img
              src={item.image}
              alt={item.name}
              className="w-10 h-10 rounded-lg object-cover"
            />

            <div className="flex-1">
              <div className="flex justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-slate-800 line-clamp-1">
                    {item.name}
                  </h4>
                  <button onClick={() => removeItem(item.id)} className="text-[10px] text-red-500 hover:underline">Remove</button>
                </div>

                <div className="text-sm font-semibold text-slate-900">
                  ${(item.price * item.quantity).toFixed(2)}
                </div>
              </div>

              {/* Quantity */}
              <div className="flex items-center gap-2 mt-2">
                <button onClick={() => updateQuantity(item.id, -1)} className="p-1 bg-slate-100 rounded hover:bg-slate-200">
                  <Minus className="w-3 h-3" />
                </button>

                <span className="text-sm font-semibold">{item.quantity}</span>

                <button onClick={() => updateQuantity(item.id, 1)} className="p-1 bg-slate-100 rounded hover:bg-slate-200">
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="border-t border-slate-200 bg-slate-50 p-4">
        <div className="flex justify-between text-sm">
          <span>Subtotal ({totalItems} items)</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>

        <div className="border-t mt-3 pt-3 flex justify-between font-bold text-lg">
          <span>Total</span>
          <span className="text-[#0ea5e9]">${total.toFixed(2)}</span>
        </div>
      </div>

      {/* Payment Buttons */}
      <div className="p-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <button className="flex items-center justify-center gap-2 py-2 border rounded-lg hover:border-[#0ea5e9]">
            <Banknote className="w-4 h-4" />
            Cash
          </button>

          <button className="flex items-center justify-center gap-2 py-2 border rounded-lg hover:border-[#0ea5e9]">
            <CreditCard className="w-4 h-4" />
            Card
          </button>
        </div>

        <button 
          onClick={handleSale}
          disabled={cart.length === 0 || loading}
          className="w-full flex items-center justify-center gap-2 py-2 bg-[#0ea5e9] hover:bg-[#0284c7] disabled:opacity-50 text-white rounded-lg font-bold transition-colors"
        >
          {loading ? 'Processing...' : 'Complete Sale'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Shirt, Check } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

const InventoryAlerts = () => {
  const { t } = useTranslation();
  const [items, setItems] = useState([]);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('/api/inventory/low-stock', { headers: { Authorization: `Bearer ${token}` }});
        setItems(res.data.data || []);
      } catch(err) {
        console.error(err);
      }
    };
    fetchAlerts();
    
    const interval = setInterval(fetchAlerts, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col h-full">
      <h3 className="text-lg font-bold text-slate-800 mb-6">{t('inventory_alerts')}</h3>
      
      <div className="space-y-4 flex-1">
        {items.length === 0 && <div className="text-sm text-slate-400 text-center mt-8">{t('no_alerts_found')}</div>}
        {(isExpanded ? items : items.slice(0, 3)).map((item, i) => (
          <div key={i} className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-slate-200 hover:shadow-sm transition-all bg-white">
            <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0">
              <Shirt className="w-6 h-6 text-slate-400" strokeWidth={1.5} />
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start mb-0.5">
                <p className="font-semibold text-sm text-slate-800 truncate pr-2">{item.name}</p>
                <div className="flex flex-col items-end shrink-0">
                  <span className="text-sm font-bold text-rose-500">{item.stock} {t('left')}</span>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wide mt-0.5">{item.category}</span>
                </div>
              </div>
              <p className="text-xs text-slate-500 truncate">{t('price_label')} ${item.price}</p>
            </div>
          </div>
        ))}
      </div>

      {items.length > 3 && (
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full mt-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-xl transition-colors"
        >
          {isExpanded ? 'Show Less' : `View All Alerts (${items.length})`}
        </button>
      )}
    </div>
  );
};

export default InventoryAlerts;

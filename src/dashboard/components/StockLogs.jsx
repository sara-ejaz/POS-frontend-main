import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, Plus, Minus, FileText } from 'lucide-react';

const StockLogs = () => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('/api/inventory/logs', { headers: { Authorization: `Bearer ${token}` }});
        setLogs(res.data.data || []);
      } catch(err) {
        console.error(err);
      }
    };
    fetchLogs();
    
    const interval = setInterval(fetchLogs, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden mb-8">
      <div className="flex justify-between items-center p-6 border-b border-slate-50">
        <div>
          <h3 className="text-xl font-bold text-slate-800 leading-tight">Stock Audit Logs</h3>
          <p className="text-sm text-slate-500 mt-1">History of manual restocks and adjustments</p>
        </div>
      </div>
      
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left min-w-800px">
          <thead>
            <tr className="border-b border-slate-100 text-xs text-slate-400 uppercase tracking-widest font-semibold bg-slate-50/50">
              <th className="px-6 py-4 font-semibold">Date</th>
              <th className="px-6 py-4 font-semibold">Product</th>
              <th className="px-6 py-4 font-semibold">Category</th>
              <th className="px-6 py-4 font-semibold">Reason</th>
              <th className="px-6 py-4 font-semibold">Change</th>
              <th className="px-6 py-4 font-semibold">Staff ID</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {logs.length === 0 && (
              <tr><td colSpan="6" className="text-center py-6 text-slate-400">No logs found</td></tr>
            )}
            {logs.slice(0, 10).map((log, index) => (
              <tr key={index} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4 font-medium text-sm text-slate-600">
                  {new Date(log.date).toLocaleDateString()} {new Date(log.date).toLocaleTimeString([], {timeStyle: 'short'})}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                      <Package className="w-4 h-4 text-slate-500" />
                    </div>
                    <span className="font-semibold text-sm text-slate-800">{log.product_id?.name || 'Unknown'}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-slate-600 font-medium">
                  {log.product_id?.category || '-'}
                </td>
                <td className="px-6 py-4">
                  <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-semibold">
                    {log.reason}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    {log.change > 0 ? (
                      <span className="flex items-center text-emerald-500 font-bold text-sm bg-emerald-50 px-2 py-1 rounded">
                        <Plus className="w-3 h-3 mr-1" /> {log.change}
                      </span>
                    ) : (
                      <span className="flex items-center text-rose-500 font-bold text-sm bg-rose-50 px-2 py-1 rounded">
                        <Minus className="w-3 h-3 mr-1" /> {Math.abs(log.change)}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-xs font-mono text-slate-400">
                  {log.user_id?.toString().slice(-6) || '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StockLogs;

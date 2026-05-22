import React, { useState } from 'react';
import {
  Building2, Mail, Phone, MapPin, Globe,
  DollarSign, Percent, Package, Receipt,
  Save, CheckCircle2, Settings2, ToggleLeft, ToggleRight,
  Calendar, AlertTriangle
} from 'lucide-react';
import { readSettings, writeSettings, DEFAULT_SETTINGS } from '../../hooks/useStoreSettings';

const TABS = [
  { id: 'store',    label: 'Store Info',    icon: Building2 },
  { id: 'pos',      label: 'POS Settings',  icon: DollarSign },
  { id: 'receipt',  label: 'Receipt',       icon: Receipt },
  { id: 'display',  label: 'Display',       icon: Settings2 },
];

const Field = ({ label, children, hint }) => (
  <div>
    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
      {label}
    </label>
    {children}
    {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
  </div>
);

const Input = ({ value, onChange, placeholder, type = 'text', prefix }) => (
  <div className="relative">
    {prefix && (
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-400">
        {prefix}
      </span>
    )}
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full ${prefix ? 'pl-8' : 'px-3'} pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] focus:border-[#e13a37] transition-all`}
    />
  </div>
);

const Toggle = ({ label, description, checked, onChange }) => (
  <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
    <div>
      <p className="text-sm font-semibold text-gray-800">{label}</p>
      {description && <p className="text-xs text-gray-400 mt-0.5">{description}</p>}
    </div>
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`flex items-center transition-all ${checked ? 'text-[#e13a37]' : 'text-gray-300'}`}
    >
      {checked
        ? <ToggleRight size={32} strokeWidth={1.5} />
        : <ToggleLeft  size={32} strokeWidth={1.5} />}
    </button>
  </div>
);

export default function Settings() {
  const [tab, setTab]         = useState('store');
  const [form, setForm]       = useState(() => readSettings());
  const [saved, setSaved]     = useState(false);
  const [dirty, setDirty]     = useState(false);

  const update = (key, val) => {
    setForm(f => ({ ...f, [key]: val }));
    setDirty(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    writeSettings(form);
    setDirty(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = () => {
    setForm({ ...DEFAULT_SETTINGS });
    setDirty(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your store configuration and preferences</p>
        </div>
        {dirty && (
          <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-full">
            <AlertTriangle size={12} /> Unsaved changes
          </span>
        )}
      </div>

      <div className="flex gap-6">
        {/* Sidebar Tabs */}
        <div className="w-48 flex-shrink-0 space-y-1">
          {TABS.map(t => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all text-left ${
                  tab === t.id
                    ? 'bg-[#e13a37] text-white shadow-lg shadow-red-500/20'
                    : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'
                }`}
              >
                <Icon size={16} />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1">
          <form onSubmit={handleSave}>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
                <h2 className="text-base font-bold text-gray-800">
                  {TABS.find(t => t.id === tab)?.label}
                </h2>
              </div>

              <div className="p-6 space-y-5">

                {/* ── Store Info ─────────────────────────────────── */}
                {tab === 'store' && (
                  <>
                    <Field label="Store Name *" hint="Displayed in the navbar across all modules">
                      <Input value={form.storeName} onChange={v => update('storeName', v)} placeholder="FashionPOS" />
                    </Field>
                    <div className="grid grid-cols-2 gap-4">
                      <Field label="Contact Email">
                        <Input type="email" value={form.storeEmail} onChange={v => update('storeEmail', v)} placeholder="contact@store.com" />
                      </Field>
                      <Field label="Contact Phone">
                        <Input value={form.storePhone} onChange={v => update('storePhone', v)} placeholder="+92 300 1234567" />
                      </Field>
                    </div>
                    <Field label="Physical Address">
                      <Input value={form.storeAddress} onChange={v => update('storeAddress', v)} placeholder="123 Main St, City, Country" />
                    </Field>
                    <Field label="Website">
                      <Input value={form.storeWebsite} onChange={v => update('storeWebsite', v)} placeholder="https://yourstore.com" />
                    </Field>
                  </>
                )}

                {/* ── POS Settings ───────────────────────────────── */}
                {tab === 'pos' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <Field label="Currency" hint="Full currency name">
                        <select
                          value={form.currency}
                          onChange={e => {
                            const symbols = { PKR: 'Rs', USD: '$', EUR: '€', GBP: '£', AED: 'د.إ', SAR: '﷼' };
                            update('currency', e.target.value);
                            update('currencySymbol', symbols[e.target.value] || e.target.value);
                          }}
                          className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all"
                        >
                          <option value="PKR">PKR — Pakistani Rupee</option>
                          <option value="USD">USD — US Dollar</option>
                          <option value="EUR">EUR — Euro</option>
                          <option value="GBP">GBP — British Pound</option>
                          <option value="AED">AED — UAE Dirham</option>
                          <option value="SAR">SAR — Saudi Riyal</option>
                        </select>
                      </Field>
                      <Field label="Currency Symbol" hint="Short symbol shown in UI">
                        <Input value={form.currencySymbol} onChange={v => update('currencySymbol', v)} placeholder="Rs" />
                      </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <Field label="Tax Rate (%)" hint="Applied to all sales">
                        <Input type="number" value={form.taxRate} onChange={v => update('taxRate', v)} placeholder="0" prefix="%" />
                      </Field>
                      <Field label="Low Stock Threshold" hint="Alert when stock falls below this">
                        <Input type="number" value={form.lowStockThreshold} onChange={v => update('lowStockThreshold', v)} placeholder="10" prefix="#" />
                      </Field>
                    </div>
                    <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-xs text-blue-700">
                      <strong>Note:</strong> Tax rate and low stock threshold are stored locally. The backend does not currently expose a store-settings API — these values are used in frontend calculations and alerts only.
                    </div>
                  </>
                )}

                {/* ── Receipt ────────────────────────────────────── */}
                {tab === 'receipt' && (
                  <>
                    <Field label="Receipt Header" hint="Printed at the top of every receipt">
                      <textarea
                        value={form.receiptHeader}
                        onChange={e => update('receiptHeader', e.target.value)}
                        rows={3}
                        placeholder="Thank you for shopping with us!"
                        className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all resize-none"
                      />
                    </Field>
                    <Field label="Receipt Footer" hint="Printed at the bottom of every receipt">
                      <textarea
                        value={form.receiptFooter}
                        onChange={e => update('receiptFooter', e.target.value)}
                        rows={3}
                        placeholder="Keep your receipt for returns within 30 days."
                        className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all resize-none"
                      />
                    </Field>
                    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                      <Toggle
                        label="Show Tax on Receipt"
                        description="Display tax amount as a separate line item"
                        checked={form.showTaxOnReceipt}
                        onChange={v => update('showTaxOnReceipt', v)}
                      />
                    </div>
                  </>
                )}

                {/* ── Display ────────────────────────────────────── */}
                {tab === 'display' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <Field label="Date Format">
                        <select
                          value={form.dateFormat}
                          onChange={e => update('dateFormat', e.target.value)}
                          className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all"
                        >
                          <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                          <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                          <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                        </select>
                      </Field>
                      <Field label="Interface Language">
                        <select
                          value={form.language}
                          onChange={e => {
                            update('language', e.target.value);
                            localStorage.setItem('fashionpos_lang', e.target.value);
                            window.dispatchEvent(new Event('languageChange'));
                          }}
                          className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all"
                        >
                          <option value="en">🇺🇸 English</option>
                          <option value="ur">🇵🇰 اردو</option>
                          <option value="ar">🇸🇦 العربية</option>
                        </select>
                      </Field>
                    </div>

                    {/* Preview Card */}
                    <div className="rounded-2xl border border-gray-100 overflow-hidden">
                      <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Live Preview — Navbar</p>
                      </div>
                      <div className="p-4 flex items-center gap-3 bg-white">
                        <div className="text-[#e13a37]">
                          <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2Zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93Zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39Z" />
                          </svg>
                        </div>
                        <span className="font-extrabold text-xl text-gray-800 tracking-tight">{form.storeName || 'FashionPOS'}</span>
                      </div>
                    </div>

                    <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 text-xs text-amber-700">
                      <strong>Note:</strong> Display settings are stored locally in your browser. They affect the UI only and are not synced to the backend server.
                    </div>
                  </>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/50">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700 font-medium transition-colors"
                >
                  Reset to defaults
                </button>
                <button
                  type="submit"
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                    saved
                      ? 'bg-green-500 text-white'
                      : 'bg-[#e13a37] text-white hover:bg-[#c92f2c] shadow-lg shadow-red-500/20'
                  }`}
                >
                  {saved ? <CheckCircle2 size={16} /> : <Save size={16} />}
                  {saved ? 'Saved!' : 'Save Settings'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

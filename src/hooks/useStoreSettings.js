import { useState, useEffect } from 'react';

export const DEFAULT_SETTINGS = {
  // Store Info
  storeName: 'FashionPOS',
  storeEmail: 'contact@fashionpos.com',
  storePhone: '',
  storeAddress: '',
  storeWebsite: '',
  // POS Config
  currency: 'PKR',
  currencySymbol: 'Rs',
  taxRate: '0',
  lowStockThreshold: '10',
  // Receipt
  receiptHeader: 'Thank you for shopping with us!',
  receiptFooter: 'Keep your receipt for returns within 30 days.',
  showTaxOnReceipt: true,
  // Display
  dateFormat: 'DD/MM/YYYY',
  language: 'en',
};

const STORAGE_KEY = 'fashionpos_settings';
const EVENT_NAME  = 'storeSettingsChanged';

export const readSettings = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
};

export const writeSettings = (settings) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  window.dispatchEvent(new Event(EVENT_NAME));
};

export const useStoreSettings = () => {
  const [settings, setSettings] = useState(readSettings);

  useEffect(() => {
    const handler = () => setSettings(readSettings());
    window.addEventListener(EVENT_NAME, handler);
    return () => window.removeEventListener(EVENT_NAME, handler);
  }, []);

  return settings;
};

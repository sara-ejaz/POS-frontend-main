import React, { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, Check } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

const Filters = ({ category, setCategory, search, setSearch, stockStatus, setStockStatus }) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const categories = [
    { value: 'All Products', label: t('all_products') },
    { value: 'Shirt', label: t('shirt') },
    { value: 'Pants', label: t('pants') },
    { value: 'Dress', label: t('dress') },
    { value: 'Jacket', label: t('jacket') },
    { value: 'Accessories', label: t('accessories') },
    { value: 'Shoes', label: t('shoes') },
    { value: 'Bags', label: t('bags') },
    { value: 'Jewelry', label: t('jewelry') },
    { value: 'Electronics', label: t('electronics') },
    { value: 'Other', label: t('other') },
  ];
  const stockOptions = [
    { value: 'All Availability', label: t('all_availability') },
    { value: 'In Stock', label: t('in_stock') },
    { value: 'Low Stock', label: t('low_stock') },
    { value: 'Out of Stock', label: t('out_of_stock') },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
      {/* Row 1: Search and Dropdown */}
      <div className="flex flex-col md:flex-row gap-4 mb-5">
        <div className="flex-1">
          <label className="sr-only" htmlFor="search-catalog">Search Catalog</label>
          <div className="text-xs font-semibold text-gray-400 tracking-wider mb-2 uppercase">{t('search_catalog')}</div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              id="search-catalog"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-full text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#e13a37] focus:border-[#e13a37] sm:text-sm transition-colors"
              placeholder={t('search_placeholder')}
            />
          </div>
        </div>
        <div className="w-full md:w-64">
          <label className="sr-only" htmlFor="stock-status">Stock Status</label>
          <div className="text-xs font-semibold text-gray-400 tracking-wider mb-2 uppercase">{t('stock_status')}</div>
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`flex items-center justify-between w-full pl-4 pr-3 py-2.5 text-sm border focus:outline-none rounded-full font-medium cursor-pointer transition-all shadow-sm ${isOpen ? 'border-[#e13a37] ring-1 ring-[#e13a37] bg-white text-slate-800' : 'border-slate-200 bg-gray-50 text-gray-700 hover:bg-slate-50 hover:border-slate-300 group'}`}
            >
              <span className="truncate">{stockOptions.find(option => option.value === stockStatus)?.label || stockStatus}</span>
              <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'text-[#e13a37] rotate-180' : 'text-slate-400 group-hover:text-[#e13a37]'}`} />
            </button>

            {isOpen && (
              <div className="absolute z-50 mt-2 w-full bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-50 py-1.5 animation-fade-in origin-top">
                {stockOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setStockStatus(option.value);
                      setIsOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm font-medium transition-colors flex items-center justify-between outline-none ${stockStatus === option.value ? 'bg-[#fef2f2] text-[#e13a37]' : 'text-slate-600 hover:bg-[#fef2f2] hover:text-[#d33a38]'}`}
                  >
                    {option.label}
                    {stockStatus === option.value && <Check className="w-4 h-4" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Row 2: Categories */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="text-xs font-semibold text-gray-400 tracking-wider uppercase whitespace-nowrap hidden sm:block">{t('categories_label')}</div>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-hide w-full">
          {categories.map((option) => (
            <button
              key={option.value}
              onClick={() => setCategory(option.value)}
              className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                category === option.value
                  ? 'bg-[#e13a37] text-white shadow-sm shadow-[#e13a37]/30'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-100'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Filters;

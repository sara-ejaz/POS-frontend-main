import { ChevronDown, Check } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useTranslation } from '../../hooks/useTranslation';

interface CategoryFiltersProps {
  activeCategory: string;
  setActiveCategory: (category: string) => void;
  stockStatus: string;
  setStockStatus: (status: string) => void;
  categories: string[];
}

export default function CategoryFilters({ activeCategory, setActiveCategory, stockStatus, setStockStatus, categories }: CategoryFiltersProps) {
  const { t } = useTranslation() as any;
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Options keyed by their string value (used for API filtering), labels are translated
  const options = [
    { value: 'All Availability', label: t('all_availability') },
    { value: 'In Stock',         label: t('in_stock')         },
    { value: 'Low Stock',        label: t('low_stock')        },
    { value: 'Out of Stock',     label: t('out_of_stock')     },
  ];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const currentLabel = options.find(o => o.value === stockStatus)?.label || stockStatus;

  return (
    <div className="border-b border-slate-200 bg-white flex items-center justify-between px-6">
      <div className="overflow-x-auto overflow-y-hidden custom-scrollbar flex-1">
        <div className="flex py-4 gap-3 min-w-max">
          {categories.map((cat) => {
            // Translate the category if a key exists, otherwise use the original
            const translationKey = cat.toLowerCase().replace(/\s+/g, '_');
            const label = cat === 'All Items' ? (t('all_items') || cat) : (t(translationKey) || cat);
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2 rounded-xl text-[14px] font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#e13a37]/30 whitespace-nowrap ${activeCategory === cat
                    ? 'bg-[#e13a37] text-white shadow-md shadow-[#e13a37]/30'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 ring-1 ring-inset ring-slate-200/50'
                  }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="ml-4 shrink-0 relative" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center justify-between w-44 pl-4 pr-3 py-2.5 text-sm border-2 focus:outline-none rounded-full font-medium cursor-pointer transition-all shadow-sm ${isOpen ? 'border-[#e13a37] ring-4 ring-[#e13a37]/10 bg-white text-slate-800' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 group'}`}
        >
          <span className="truncate">{currentLabel}</span>
          <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'text-[#e13a37] rotate-180' : 'text-slate-400 group-hover:text-[#e13a37]'}`} />
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-50 z-50 overflow-hidden py-1.5 animation-fade-in origin-top-right">
            {options.map((option) => (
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
  );
}

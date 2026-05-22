const categories = [
  { key: 'all_items', label: 'All Items' },
  { key: 'shirts', label: 'Shirts' },
  { key: 'pants', label: 'Pants' },
  { key: 'dresses', label: 'Dresses' },
  { key: 'jackets', label: 'Jackets' },
  { key: 'accessories', label: 'Accessories' },
  { key: 'footwear', label: 'Footwear' }
];

interface CategoryFiltersProps {
  activeCategory: string;
  setActiveCategory: (category: string) => void;
}

export default function CategoryFilters({ activeCategory, setActiveCategory }: CategoryFiltersProps) {
  const { t } = useTranslation();
  return (
    <div className="border-b border-slate-200 bg-white">
      <div className="overflow-x-auto overflow-y-hidden custom-scrollbar">
        <div className="flex px-6 py-4 gap-3 min-w-max">
          {categories.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setActiveCategory(cat.label)}
              className={`px-5 py-2 rounded-xl text-[14px] font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/30 whitespace-nowrap ${
                activeCategory === cat.label
                  ? 'bg-[#0ea5e9] text-white shadow-md shadow-[#0ea5e9]/20'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 ring-1 ring-inset ring-slate-200/50'
              }`}
            >
              {t(cat.key)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

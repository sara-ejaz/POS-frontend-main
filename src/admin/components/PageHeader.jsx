import React from 'react';
import { Plus } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

const PageHeader = ({ onAddClick }) => {
  const { t } = useTranslation();

  return (
    <div className="py-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">{t('product_management')}</h1>
        <p className="mt-2 text-sm text-gray-500">
          {t('product_management_desc')}
        </p>
      </div>
      <div className="flex-shrink-0">
        <button 
          onClick={onAddClick}
          className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-2.5 border border-transparent rounded-full shadow-sm text-sm font-medium text-white bg-[#e13a37] hover:bg-[#c62828] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#e13a37] transition-all hover:shadow-[0_4px_10px_rgba(225,58,55,0.3)] hover:-translate-y-0.5 mt-2"
        >
          <Plus className="-ml-1 mr-2 h-5 w-5" />
          {t('add_new_product')}
        </button>
      </div>
    </div>
  );
};

export default PageHeader;

import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { X, ChevronDown, Check } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

const ProductModal = ({ product, onClose, onSuccess }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: '',
    category: 'Shirt',
    price: '',
    stock: '',
    description: '',
    sku: '',
    isActive: true,
  });
  const [imageFile, setImageFile] = useState(null);
  const isEdit = !!product;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const categoryRef = useRef(null);

  const categories = ['Shirt', 'Pants', 'Dress', 'Jacket', 'Accessories', 'Shoes', 'Bags', 'Jewelry', 'Electronics', 'Other'];

  useEffect(() => {
    function handleClickOutside(event) {
      if (categoryRef.current && !categoryRef.current.contains(event.target)) {
        setIsCategoryOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (product) {
      // Treat 'N/A' (set by ProductTable display) as empty — never send it as a real SKU
      const cleanSku = (product.sku && product.sku !== 'N/A') ? product.sku : '';
      setFormData({
        name: product.name || '',
        category: product.category || 'Shirt',
        price: product.price || '',
        stock: product.stock || '',
        description: product.description || '',
        sku: cleanSku,
        isActive: product.isActive !== undefined ? product.isActive : true,
      });
      setImageFile(null);
    }
  }, [product]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const getCleanToken = () => {
      let t = localStorage.getItem('token') || localStorage.getItem('sa_token');
      if (t && t.startsWith('"') && t.endsWith('"')) t = t.slice(1, -1);
      return t;
    };
    const token = getCleanToken();
    const config = { headers: { Authorization: `Bearer ${token}` } };
    
    // Convert string to match backend requirement (FormData usually for images but here we can just use FormData)
    // Actually the README says: Request Body (form-data)
    const payload = new FormData();
    payload.append('name', formData.name);
    payload.append('category', formData.category);
    payload.append('price', Number(formData.price));
    payload.append('stock', Number(formData.stock));
    if (formData.description) payload.append('description', formData.description);
    // Only send SKU if it's a real value (not empty or the display placeholder 'N/A')
    const cleanSku = formData.sku?.trim();
    if (cleanSku && cleanSku !== 'N/A') payload.append('sku', cleanSku);
    payload.append('isActive', formData.isActive);
    if (imageFile) payload.append('image', imageFile);

    try {
      if (product) {
        await axios.put(`/api/products/${product.id}`, payload, {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        });
      } else {
        await axios.post('/api/products', payload, {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        });
      }
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || t('verification_failed_admin'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose}></div>

        <div className="inline-block align-bottom bg-white rounded-xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4 relative">
            <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-500">
              <X className="h-6 w-6" />
            </button>
            
            <h3 className="text-xl leading-6 font-bold text-gray-900 mb-5">
              {product ? t('edit_product') : t('add_new_product')}
            </h3>

            {error && <div className="mb-4 text-sm text-red-600 bg-red-50 p-2 rounded">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('product_name')} *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#e13a37] focus:border-[#e13a37] sm:text-sm transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('sku')} ({t('unique') || 'Unique'})</label>
                  <input
                    type="text"
                    value={formData.sku}
                    onChange={e => setFormData({ ...formData, sku: e.target.value })}
                    placeholder="e.g. SH-001"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#e13a37] focus:border-[#e13a37] sm:text-sm transition-colors"
                  />
                </div>
              </div>

              <div className="relative" ref={categoryRef}>
                <label className="block text-sm font-medium text-gray-700">{t('category')}</label>
                <div className="mt-1 relative">
                  <button
                    type="button"
                    onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                    className={`bg-white w-full border ${isCategoryOpen ? 'border-[#e13a37] ring-1 ring-[#e13a37]' : 'border-gray-300'} rounded-md shadow-sm py-2 px-3 text-left focus:outline-none focus:ring-1 focus:ring-[#e13a37] focus:border-[#e13a37] sm:text-sm transition-colors flex justify-between items-center`}
                  >
                    <span>{t(formData.category.toLowerCase()) || formData.category}</span>
                    <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${isCategoryOpen ? 'rotate-180 text-[#e13a37]' : ''}`} />
                  </button>
                  {isCategoryOpen && (
                    <div className="absolute z-10 mt-1 w-full bg-white rounded-md shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-50 py-1.5 text-sm max-h-60 overflow-auto origin-top animation-fade-in">
                      {categories.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => {
                            setFormData({ ...formData, category: c });
                            setIsCategoryOpen(false);
                          }}
                          className={`w-full text-left px-4 py-2 flex items-center justify-between outline-none transition-colors ${
                            formData.category === c ? 'bg-[#fef2f2] text-[#e13a37] font-semibold' : 'text-slate-600 hover:bg-[#fef2f2] hover:text-[#d33a38]'
                          }`}
                        >
                          {t(c.toLowerCase()) || c}
                          {formData.category === c && <Check className="w-4 h-4" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('price')} ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={formData.price}
                    onChange={e => setFormData({ ...formData, price: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#e13a37] focus:border-[#e13a37] sm:text-sm transition-colors"
                  />
                </div>
                <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('stock_quantity') || 'Stock Quantity'} {isEdit && <span className="text-xs text-[#e13a37] font-normal ml-2">({t('use_restock_icon') || 'Use Restock icon in table'})</span>}
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  disabled={isEdit}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#e13a37] focus:border-[#e13a37] transition-colors ${isEdit ? 'bg-gray-100 cursor-not-allowed opacity-70' : ''}`}
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                />
            </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">{t('product_image') || 'Product Image'}</label>
                <div className="mt-1 flex items-center">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => setImageFile(e.target.files[0])}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-[#e13a37] hover:file:bg-red-100 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">{t('description')}</label>
                <textarea
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#e13a37] focus:border-[#e13a37] sm:text-sm transition-colors"
                  rows="2"
                ></textarea>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={e => setFormData({ ...formData, isActive: e.target.checked })}
                  className="h-4 w-4 text-[#e13a37] focus:ring-[#e13a37] border-gray-300 rounded"
                />
                <label htmlFor="isActive" className="text-sm font-medium text-gray-700">{t('active_visible_pos') || 'Active and visible in POS'}</label>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-full text-white bg-[#e13a37] hover:bg-[#c62828] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#e13a37] transition-all"
                >
                  {loading ? t('saving') : t('save_product')}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;

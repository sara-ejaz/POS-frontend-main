import React, { useEffect, useState, useCallback } from 'react';
import { Image as ImageIcon, Pencil, Trash2, ChevronLeft, ChevronRight, PackagePlus, X, AlertTriangle } from 'lucide-react';
import axios from 'axios';
import { useTranslation } from '../../hooks/useTranslation';

const getCleanToken = () => {
  let token = localStorage.getItem('token') || localStorage.getItem('sa_token');
  if (token && token.startsWith('"') && token.endsWith('"')) token = token.slice(1, -1);
  return token;
};

// ─── Restock Modal ─────────────────────────────────────────────────────────────
function RestockModal({ product, onClose, onSuccess }) {
  const { t } = useTranslation();
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('Restock');
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const qty = Number(amount);
    if (!qty || qty <= 0) { setError(t('enter_valid_qty')); return; }
    setLoading(true);
    setError('');
    try {
      await axios.put('/api/inventory/update', {
        items: [{ productId: product.id, restock: qty, reason }]
      }, { headers: { Authorization: `Bearer ${getCleanToken()}` } });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || t('stock_update_failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <PackagePlus size={18} className="text-[#e13a37]" /> {t('restock_product')}
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">{product.name}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-3 py-2 text-xs flex items-center gap-2">
              <AlertTriangle size={14} /> {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
              {t('quantity_to_add')} *
            </label>
            <input
              type="number"
              min="1"
              required
              autoFocus
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="e.g. 50"
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] focus:border-[#e13a37] transition-all"
            />
            <p className="text-xs text-gray-400 mt-1">{t('current_stock')}: <span className="font-semibold text-gray-700">{product.stock}</span></p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
              {t('reason')} *
            </label>
            <select
              value={reason}
              onChange={e => setReason(e.target.value)}
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e13a37] transition-all"
            >
              <option value="Restock">{t('restock_shipment')}</option>
              <option value="Correction">{t('correction_count')}</option>
              <option value="Return">{t('return_customer')}</option>
            </select>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-all"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2.5 bg-[#e13a37] text-white rounded-xl text-sm font-semibold hover:bg-[#c92f2c] transition-all shadow-lg shadow-red-500/20 disabled:opacity-60"
            >
              {loading ? t('saving') : t('add_stock')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Delete Confirm Modal ───────────────────────────────────────────────────────
function DeleteModal({ product, onClose, onSuccess }) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handleDelete = async () => {
    setLoading(true);
    setError('');
    try {
      await axios.delete(`/api/products/${product.id}`, {
        headers: { Authorization: `Bearer ${getCleanToken()}` }
      });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || t('delete_failed'));
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
        <div className="p-6 text-center">
          <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trash2 size={24} className="text-[#e13a37]" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">{t('delete_product')}?</h3>
          <p className="text-sm text-gray-500">
            {t('confirm_delete_product_desc')?.replace('{name}', product.name) || `Are you sure you want to delete "${product.name}"? This cannot be undone.`}
          </p>

          {error && (
            <div className="mt-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-3 py-2 text-xs">
              {error}
            </div>
          )}

          <div className="flex gap-3 mt-5">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-all"
            >
              {t('cancel')}
            </button>
            <button
              onClick={handleDelete}
              disabled={loading}
              className="flex-1 px-4 py-2.5 bg-[#e13a37] text-white rounded-xl text-sm font-semibold hover:bg-[#c92f2c] transition-all shadow-lg shadow-red-500/20 disabled:opacity-60"
            >
              {loading ? t('deleting') : t('yes_delete')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Status Badge ───────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const { t } = useTranslation();
  const isOut = status === 'Out of Stock';
  const isLow = status === 'Low Stock';
  const dotColor  = isOut ? 'bg-red-500'    : isLow ? 'bg-yellow-500' : 'bg-green-500';
  const bgColor   = isOut ? 'bg-red-50'     : isLow ? 'bg-yellow-50'  : 'bg-green-50';
  const textColor = isOut ? 'text-red-700'  : isLow ? 'text-yellow-700' : 'text-green-700';
  const label     = isOut ? t('out_of_stock') : isLow ? t('low_stock') : t('in_stock');
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${bgColor} ${textColor}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
      {label}
    </span>
  );
};

// ─── Main Component ─────────────────────────────────────────────────────────────
const ProductTable = ({ refreshTrigger, setRefreshTrigger, category, search, stockStatus, onEditClick }) => {
  const { t } = useTranslation();
  const [products, setProducts]       = useState([]);
  const [loading, setLoading]         = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [restockProduct, setRestockProduct] = useState(null); // product being restocked
  const [deleteProduct, setDeleteProduct]   = useState(null); // product being deleted
  const itemsPerPage = 5;

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const token = getCleanToken();
      const response = await axios.get('/api/products?limit=1000', {
        headers: { Authorization: `Bearer ${token}` }
      });

      let mappedProducts = response.data.data.map(p => {
        let status = 'In Stock';
        if (p.isOutOfStock || p.stock === 0) status = 'Out of Stock';
        else if (p.isLowStock || (p.stock > 0 && p.stock <= 10)) status = 'Low Stock';
        return {
          id: p._id,
          name: p.name,
          sku: p.sku || 'N/A',
          category: p.category,
          price: p.price,
          priceFormatted: `$${p.price.toFixed(2)}`,
          stock: p.stock,
          status,
          description: p.description,
          image: p.image
        };
      });

      if (category && category !== 'All Products') {
        if (category === 'Other') {
          const predefined = ['Shirt', 'Pants', 'Dress', 'Jacket', 'Accessories'];
          mappedProducts = mappedProducts.filter(p => !predefined.includes(p.category));
        } else {
          mappedProducts = mappedProducts.filter(p => p.category === category);
        }
      }
      if (search) {
        const lowerSearch = search.toLowerCase();
        mappedProducts = mappedProducts.filter(
          p => p.name.toLowerCase().includes(lowerSearch) || p.sku.toLowerCase().includes(lowerSearch)
        );
      }
      if (stockStatus && stockStatus !== 'All Availability') {
        mappedProducts = mappedProducts.filter(p => p.status === stockStatus);
      }
      setProducts(mappedProducts);
    } catch (err) {
      console.error('Failed to fetch products:', err);
    } finally {
      setLoading(false);
    }
  }, [refreshTrigger, category, search, stockStatus]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);
  useEffect(() => { setCurrentPage(1); }, [category, search, stockStatus]);

  if (loading) return <div className="p-8 text-center text-gray-500">{t('loading_products')}</div>;

  const totalProducts  = products.length;
  const totalPages     = Math.ceil(totalProducts / itemsPerPage);
  const startIndex     = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = products.slice(startIndex, startIndex + itemsPerPage);
  const displayStart   = totalProducts === 0 ? 0 : startIndex + 1;
  const displayEnd     = Math.min(startIndex + itemsPerPage, totalProducts);

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('product_name')}</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('sku')}</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('category')}</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('price')}</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('stock_level')}</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('status')}</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {paginatedProducts.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-gray-100 rounded flex items-center justify-center overflow-hidden">
                        {product.image && product.image !== '/uploads/default.jpg' ? (
                          <img src={product.image.startsWith('http') ? product.image : `http://localhost:8000${product.image}`} alt={product.name} className="h-full w-full object-cover" />
                        ) : (
                          <ImageIcon className="h-5 w-5 text-gray-400" />
                        )}
                      </div>
                      <div className="ml-4 text-sm font-semibold text-gray-900">{product.name}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{product.sku}</td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 inline-flex text-xs font-medium rounded-md bg-gray-100 text-gray-600">
                      {t(product.category.toLowerCase().replace(/\s+/g, '_')) || product.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{product.priceFormatted}</td>
                  <td className="px-6 py-4">
                    <span className={`text-sm font-medium ${product.stock <= 10 && product.stock > 0 ? 'text-yellow-600' : product.stock === 0 ? 'text-red-500' : 'text-gray-900'}`}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-6 py-4"><StatusBadge status={product.status} /></td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-3">
                      <button
                        onClick={() => setRestockProduct(product)}
                        className="text-gray-400 hover:text-green-500 transition-colors"
                        title="Restock"
                      >
                        <PackagePlus className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onEditClick(product)}
                        className="text-gray-400 hover:text-[#e13a37] transition-colors"
                        title={t('edit_product')}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleteProduct(product)}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                        title={t('delete_product')}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-gray-100">
          {paginatedProducts.map((product) => (
            <div key={product.id} className="p-4 bg-white hover:bg-gray-50 transition-colors">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0 h-12 w-12 bg-gray-100 rounded flex items-center justify-center overflow-hidden">
                    {product.image && product.image !== '/uploads/default.jpg' ? (
                      <img src={product.image.startsWith('http') ? product.image : `http://localhost:8000${product.image}`} alt={product.name} className="h-full w-full object-cover" />
                    ) : (
                      <ImageIcon className="h-6 w-6 text-gray-400" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">{product.name}</h3>
                    <div className="text-xs text-gray-500 mt-1">{product.sku}</div>
                  </div>
                </div>
                <StatusBadge status={product.status} />
              </div>
              <div className="flex justify-between items-center mb-3 text-sm">
                <span className="px-2.5 py-1 inline-flex text-xs font-medium rounded-md bg-gray-100 text-gray-600">
                  {t(product.category.toLowerCase().replace(/\s+/g, '_')) || product.category}
                </span>
                <div className="font-medium text-gray-900">{product.priceFormatted}</div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <div className="text-sm text-gray-500">
                  {t('stock_label')}: <span className={`font-medium ${product.stock <= 10 && product.stock > 0 ? 'text-yellow-600' : product.stock === 0 ? 'text-red-500' : 'text-gray-900'}`}>{product.stock}</span>
                </div>
                <div className="flex gap-4">
                  <button onClick={() => setRestockProduct(product)} className="text-gray-400 hover:text-green-500"><PackagePlus className="h-4 w-4" /></button>
                  <button onClick={() => onEditClick(product)} className="text-gray-400 hover:text-[#e13a37]"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => setDeleteProduct(product)} className="text-gray-400 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="bg-white border-t border-gray-200 px-4 py-3 sm:px-6 flex items-center justify-between">
          <div className="hidden sm:block">
            <p className="text-sm text-gray-500">
              {t('showing')} <span className="font-medium text-gray-900">{displayStart}</span> {t('to')} <span className="font-medium text-gray-900">{displayEnd}</span> {t('of')} <span className="font-medium text-gray-900">{totalProducts}</span> {t('products_label')}
            </p>
          </div>
          <div className="flex-1 flex justify-between sm:justify-end gap-2">
            <div className="sm:hidden flex items-center">
              <p className="text-sm text-gray-500"><span className="font-medium text-gray-900">{displayStart}</span>-<span className="font-medium text-gray-900">{displayEnd}</span> {t('of')} <span className="font-medium text-gray-900">{totalProducts}</span></p>
            </div>
            <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => Math.max(1, p - 1))} className="p-2 border border-gray-300 bg-white text-sm text-gray-500 hover:bg-gray-50 rounded-md shadow-sm disabled:opacity-50 disabled:cursor-not-allowed">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="hidden sm:flex space-x-1">
              {Array.from({ length: totalPages }).map((_, i) => (
                <button key={i} onClick={() => setCurrentPage(i + 1)} className={`px-3.5 py-2 border text-sm font-medium rounded-md shadow-sm ${currentPage === i + 1 ? 'border-[#e13a37] bg-[#e13a37] text-white' : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'}`}>
                  {i + 1}
                </button>
              ))}
            </div>
            <button disabled={currentPage === totalPages || totalPages === 0} onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} className="p-2 border border-gray-300 bg-white text-sm text-gray-500 hover:bg-gray-50 rounded-md shadow-sm disabled:opacity-50 disabled:cursor-not-allowed">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Restock Modal */}
      {restockProduct && (
        <RestockModal
          product={restockProduct}
          onClose={() => setRestockProduct(null)}
          onSuccess={() => {
            setRestockProduct(null);
            setRefreshTrigger(prev => prev + 1);
          }}
        />
      )}

      {/* Delete Confirm Modal */}
      {deleteProduct && (
        <DeleteModal
          product={deleteProduct}
          onClose={() => setDeleteProduct(null)}
          onSuccess={() => {
            setDeleteProduct(null);
            setRefreshTrigger(prev => prev + 1);
          }}
        />
      )}
    </>
  );
};

export default ProductTable;

import { useState, useEffect } from 'react';
import axios from 'axios';
import ProductCard from './ProductCard';
import { useTranslation } from '../../hooks/useTranslation';

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  stockCount: number;
  category: string;
}

interface ProductGridProps {
  activeCategory: string;
  searchQuery: string;
  stockStatus: string;
  onAddToCart: (product: Product) => void;
  refreshTrigger: number;
  onCategoriesLoaded: (categories: string[]) => void;
}

export default function ProductGrid({ activeCategory, searchQuery, stockStatus, onAddToCart, refreshTrigger, onCategoriesLoaded }: ProductGridProps) {
  const { t } = useTranslation() as any;
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('/api/products?limit=1000', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const mapped = res.data.data.map((p: any) => ({
          id: p._id,
          name: p.name,
          price: p.price,
          image: p.image.startsWith('http') ? p.image : `http://localhost:8000${p.image}`,
          stockCount: p.stock,
          category: p.category
        }));
        setProducts(mapped);
        
        // Extract unique categories and include "All Items" at the beginning
        const uniqueCategories = Array.from(new Set(res.data.data.map((p: any) => p.category))) as string[];
        onCategoriesLoaded(['All Items', ...uniqueCategories]);
        
      } catch (err) {
        console.error("Failed to fetch products:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [refreshTrigger]);

  const filteredProducts = products.filter(product => {
    const matchesCategory = activeCategory === 'All Items' || product.category === activeCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    let status = 'In Stock';
    if (product.stockCount === 0) {
      status = 'Out of Stock';
    } else if (product.stockCount > 0 && product.stockCount <= 10) {
      status = 'Low Stock';
    }
    
    const matchesStock = stockStatus === 'All Availability' || status === stockStatus;
    
    return matchesCategory && matchesSearch && matchesStock;
  });

  if (loading) {
    return (
      <div className="flex-1 overflow-y-auto bg-slate-50/50 p-6 flex justify-center items-center">
        <div className="text-slate-500">{t('loading_products') || 'Loading products...'}</div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50/50 p-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-5">
        {filteredProducts.map(product => (
          <div key={product.id} onClick={() => onAddToCart(product)}>
            <ProductCard
              name={product.name}
              price={product.price}
              image={product.image}
              stockCount={product.stockCount}
            />
          </div>
        ))}
      </div>
      
      {filteredProducts.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full text-slate-400 py-12">
          <p className="text-lg">{t('no_products_match') || 'No products found.'}</p>
        </div>
      )}
    </div>
  );
}

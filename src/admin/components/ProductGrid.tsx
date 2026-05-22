import { useState, useEffect } from 'react';
import axios from 'axios';
import ProductCard from './ProductCard';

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
  onAddToCart: (product: Product) => void;
  refreshTrigger: number;
}

export default function ProductGrid({ activeCategory, searchQuery, onAddToCart, refreshTrigger }: ProductGridProps) {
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
    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex-1 overflow-y-auto bg-slate-50/50 p-6 flex justify-center items-center">
        <div className="text-slate-500">Loading products...</div>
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
          <p className="text-lg">No products found.</p>
        </div>
      )}
    </div>
  );
}

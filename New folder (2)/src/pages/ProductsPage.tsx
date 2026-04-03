import React, { useState, useMemo } from 'react';
import { Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { Filter, ChevronDown, Search, X, SlidersHorizontal } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

interface ProductsPageProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
}

const CATEGORIES = ['All', 'Keyboards', 'Mice', 'Headphones', 'Gamepads', 'Cables', 'TWS'];

export const ProductsPage: React.FC<ProductsPageProps> = ({ products, onAddToCart }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState<'newest' | 'earliest' | 'price-low' | 'price-high'>('newest');
  const [budgetRange, setBudgetRange] = useState<[number, number]>([0, 1000]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const searchQuery = searchParams.get('q') || '';

  const filteredProducts = useMemo(() => {
    return products
      .filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                             p.category.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
        const matchesBudget = p.price >= budgetRange[0] && p.price <= budgetRange[1];
        return matchesSearch && matchesCategory && matchesBudget;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
        if (sortBy === 'earliest') return new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime();
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        return 0;
      });
  }, [products, searchQuery, selectedCategory, sortBy, budgetRange]);

  const clearSearch = () => {
    setSearchParams({});
  };

  return (
    <div className="pt-32 pb-20 px-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row gap-12">
        {/* Sidebar */}
        <aside className={`md:w-64 space-y-8 ${isSidebarOpen ? 'block' : 'hidden md:block'}`}>
          <div>
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Filter size={18} className="text-primary" /> Categories
            </h3>
            <div className="space-y-2">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`w-full text-left px-4 py-2 rounded-xl text-sm transition-all ${
                    selectedCategory === cat 
                      ? 'bg-primary text-white font-bold' 
                      : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <SlidersHorizontal size={18} className="text-primary" /> Budget Range
            </h3>
            <div className="px-2 space-y-4">
              <input 
                type="range" 
                min="0" 
                max="1000" 
                step="10"
                value={budgetRange[1]}
                onChange={(e) => setBudgetRange([budgetRange[0], parseInt(e.target.value)])}
                className="w-full accent-primary bg-white/10 rounded-lg appearance-none h-2"
              />
              <div className="flex justify-between text-xs text-gray-400">
                <span>$0</span>
                <span className="text-primary font-bold">${budgetRange[1]}</span>
                <span>$1000+</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
            <div>
              <h2 className="text-3xl font-bold tracking-tight mb-2">
                {searchQuery ? `Search results for "${searchQuery}"` : 'All Gear'}
              </h2>
              <p className="text-gray-500 text-sm">{filteredProducts.length} products found</p>
            </div>

            <div className="flex items-center gap-4 w-full md:w-auto">
              <div className="relative flex-1 md:w-48">
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm appearance-none focus:outline-none focus:border-primary transition-colors"
                >
                  <option value="newest">Newest First</option>
                  <option value="earliest">Earliest First</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
                <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
              </div>
              
              <button 
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="md:hidden p-2 bg-white/5 border border-white/10 rounded-xl"
              >
                <SlidersHorizontal size={20} />
              </button>
            </div>
          </div>

          {searchQuery && (
            <div className="mb-8 flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-xl w-fit">
              <span className="text-sm font-medium">Searching: {searchQuery}</span>
              <button onClick={clearSearch} className="hover:bg-primary/20 rounded-full p-1">
                <X size={14} />
              </button>
            </div>
          )}

          {filteredProducts.length === 0 ? (
            <div className="py-20 text-center space-y-4">
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto text-gray-500">
                <Search size={32} />
              </div>
              <h3 className="text-xl font-bold">No products found</h3>
              <p className="text-gray-500">Try adjusting your filters or search query</p>
              <button 
                onClick={() => {
                  setSelectedCategory('All');
                  setBudgetRange([0, 1000]);
                  clearSearch();
                }}
                className="text-primary font-bold hover:underline"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

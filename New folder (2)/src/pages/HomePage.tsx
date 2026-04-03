import React, { useMemo } from 'react';
import { Hero } from '../components/Hero';
import { ProductCard } from '../components/ProductCard';
import { Product } from '../types';
import { TrendingUp, Zap, Filter, ArrowRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

interface HomePageProps {
  products: Product[];
  isLoading: boolean;
  onAddToCart: (product: Product) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ products, isLoading, onAddToCart }) => {
  const bestSellers = useMemo(() => products.filter(p => p.isBestSeller || p.price > 200), [products]);
  const flashDeals = useMemo(() => products.filter(p => p.isFlashDeal || p.price < 150), [products]);

  if (isLoading) {
    return (
      <div className="py-40 flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-primary" size={48} />
        <p className="text-gray-500 font-medium">Loading Nexus Gear...</p>
      </div>
    );
  }

  return (
    <>
      <Hero />

      {/* Best Sellers Section */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="flex items-center gap-3 mb-10">
          <TrendingUp className="text-primary" />
          <h2 className="text-3xl font-bold tracking-tight">Best Sellers</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.slice(0, 4).map(product => (
            <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
          ))}
        </div>
      </section>

      {/* Flash Deals Section */}
      <section id="deals" className="bg-white/[0.02] py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-10">
            <Zap className="text-accent" />
            <h2 className="text-3xl font-bold tracking-tight">Flash Deals</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {flashDeals.slice(0, 4).map(product => (
              <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
            ))}
          </div>
        </div>
      </section>

      {/* Explore All Gear Section */}
      <section id="products" className="max-w-7xl mx-auto px-6 py-20">
        <div className="flex items-center justify-between gap-6 mb-12">
          <div className="flex items-center gap-3">
            <Filter className="text-primary" />
            <h2 className="text-3xl font-bold tracking-tight">Explore All Gear</h2>
          </div>
          
          <Link to="/products" className="hidden md:flex items-center gap-2 text-primary font-semibold hover:underline">
            View All Products <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.slice(0, 8).map(product => (
            <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
          ))}
        </div>

        <div className="mt-12 flex justify-center md:hidden">
          <Link to="/products" className="bg-white/5 hover:bg-white/10 text-white px-8 py-4 rounded-2xl font-bold transition-all border border-white/5 w-full text-center">
            View All Products
          </Link>
        </div>
      </section>
    </>
  );
};

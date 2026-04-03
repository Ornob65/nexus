import React from 'react';
import { Product } from '../types';
import { Plus, Star } from 'lucide-react';
import { motion } from 'motion/react';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="glass rounded-2xl p-4 group flex flex-col h-full"
    >
      <div className="relative aspect-square rounded-xl overflow-hidden mb-4 bg-white/5">
        <img 
          src={product.image_url} 
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        {product.isFlashDeal && (
          <div className="absolute top-2 left-2 bg-accent text-black text-[10px] font-bold px-2 py-1 rounded">
            FLASH DEAL
          </div>
        )}
        {product.isBestSeller && (
          <div className="absolute top-2 right-2 bg-primary text-white text-[10px] font-bold px-2 py-1 rounded flex items-center gap-1">
            <Star size={10} fill="currentColor" /> BEST SELLER
          </div>
        )}
      </div>
      
      <div className="flex-1">
        <p className="text-xs text-gray-500 mb-1">{product.category}</p>
        <h3 className="font-semibold text-sm mb-2 line-clamp-1">{product.name}</h3>
        <div className="flex items-center gap-2">
          {product.discountPrice ? (
            <>
              <span className="text-primary font-bold">${product.discountPrice}</span>
              <span className="text-xs text-gray-500 line-through">${product.price}</span>
            </>
          ) : (
            <span className="text-white font-bold">${product.price}</span>
          )}
        </div>
      </div>

      <button 
        onClick={() => onAddToCart(product)}
        className="mt-4 w-full bg-white/5 hover:bg-primary hover:text-white transition-all py-2 rounded-xl text-sm font-medium flex items-center justify-center gap-2 border border-white/5"
      >
        <Plus size={16} /> Add to Cart
      </button>
    </motion.div>
  );
};

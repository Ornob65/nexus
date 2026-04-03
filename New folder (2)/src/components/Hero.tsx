import React from 'react';
import { ArrowRight, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

export const Hero: React.FC = () => {
  return (
    <section className="relative pt-32 pb-20 px-6 overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-primary/20 blur-[120px] -z-10 rounded-full" />
      
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center gap-2 bg-accent/10 text-accent px-3 py-1 rounded-full text-xs font-bold mb-6 border border-accent/20">
            <Zap size={14} fill="currentColor" /> FLASH SALE IS LIVE
          </div>
          <h1 className="text-5xl lg:text-7xl font-bold tracking-tighter leading-tight mb-6">
            ELEVATE YOUR <br />
            <span className="text-primary">GAMING EXPERIENCE</span>
          </h1>
          <p className="text-gray-400 text-lg mb-8 max-w-lg">
            Discover the next generation of high-performance gaming peripherals. Engineered for precision, built for victory.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to="/products" className="bg-primary hover:bg-blue-600 text-white px-8 py-4 rounded-2xl font-bold transition-all flex items-center gap-2 group">
              Shop Now <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <a href="#deals" className="bg-white/5 hover:bg-white/10 text-white px-8 py-4 rounded-2xl font-bold transition-all border border-white/5">
              View Deals
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
          className="relative"
        >
          <div className="aspect-square rounded-3xl overflow-hidden glass p-4">
            <img 
              src="https://picsum.photos/seed/gaming-setup-pro/800/800" 
              alt="Premium Gaming Gear"
              className="w-full h-full object-cover rounded-2xl"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="absolute -bottom-6 -left-6 glass p-4 rounded-2xl shadow-2xl animate-bounce-slow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center text-black font-bold">
                -30%
              </div>
              <div>
                <p className="text-xs text-gray-400">Limited Time</p>
                <p className="font-bold">Flash Deals</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

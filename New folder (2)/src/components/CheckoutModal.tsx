import React, { useState } from 'react';
import { X, CreditCard, Truck, CheckCircle2, AlertCircle, Ticket } from 'lucide-react';
import { CartItem, Voucher } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { supabase } from '../lib/supabase';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onSuccess: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ isOpen, onClose, items, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    contact: '',
    paymentMethod: 'cod' as 'cod' | 'bkash'
  });
  const [voucherCode, setVoucherCode] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState<Voucher | null>(null);
  const [voucherError, setVoucherError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);

  const subtotal = items.reduce((sum, item) => sum + (item.discountPrice || item.price) * item.quantity, 0);
  const discountAmount = appliedVoucher ? (subtotal * appliedVoucher.discount_percentage) / 100 : 0;
  const total = subtotal - discountAmount;

  const handleApplyVoucher = async () => {
    setVoucherError('');
    if (!voucherCode) return;

    try {
      const { data, error } = await supabase
        .from('vouchers')
        .select('*')
        .eq('code', voucherCode.toUpperCase())
        .eq('is_active', true)
        .single();

      if (error || !data) {
        setVoucherError('Invalid or expired voucher code');
        setAppliedVoucher(null);
        return;
      }

      const expirationDate = new Date(data.expiration_date);
      if (expirationDate < new Date()) {
        setVoucherError('This voucher has expired');
        setAppliedVoucher(null);
        return;
      }

      setAppliedVoucher(data);
    } catch (err) {
      setVoucherError('Error validating voucher');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // 1. Create Order
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_name: formData.name,
          address: formData.address,
          contact: formData.contact,
          total_amount: total,
          status: 'pending'
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // 2. Create Order Items
      const orderItems = items.map(item => ({
        order_id: order.id,
        product_id: item.id,
        quantity: item.quantity,
        price_at_purchase: item.discountPrice || item.price
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      setOrderComplete(true);
      setTimeout(() => {
        onSuccess();
        onClose();
        setOrderComplete(false);
        setFormData({ name: '', address: '', contact: '', paymentMethod: 'cod' });
        setAppliedVoucher(null);
        setVoucherCode('');
      }, 3000);

    } catch (err) {
      console.error('Checkout error:', err);
      alert('Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
      />
      
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="relative w-full max-w-4xl bg-[#0f0f0f] rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]"
      >
        {orderComplete ? (
          <div className="w-full p-12 flex flex-col items-center justify-center text-center space-y-6">
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center text-white"
            >
              <CheckCircle2 size={48} />
            </motion.div>
            <h2 className="text-3xl font-bold">Order Confirmed!</h2>
            <p className="text-gray-400 max-w-md">
              Thank you for your purchase, {formData.name}. Your order has been placed and is being processed.
            </p>
          </div>
        ) : (
          <>
            {/* Left Side: Form */}
            <div className="flex-1 p-8 overflow-y-auto">
              <h2 className="text-2xl font-bold mb-6">Confirm Product</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Full Name</label>
                    <input 
                      required
                      type="text"
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Shipping Address</label>
                    <textarea 
                      required
                      value={formData.address}
                      onChange={e => setFormData({...formData, address: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-colors h-24 resize-none"
                      placeholder="Street, City, Zip Code"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Contact Number</label>
                    <input 
                      required
                      type="tel"
                      value={formData.contact}
                      onChange={e => setFormData({...formData, contact: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                      placeholder="+880 1XXX XXXXXX"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-3">Payment Method</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, paymentMethod: 'cod'})}
                      className={`p-4 rounded-2xl border flex flex-col items-center gap-2 transition-all ${
                        formData.paymentMethod === 'cod' 
                          ? 'border-primary bg-primary/10 text-primary' 
                          : 'border-white/10 bg-white/5 text-gray-400 hover:border-white/20'
                      }`}
                    >
                      <Truck size={24} />
                      <span className="text-xs font-bold">Cash on Delivery</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, paymentMethod: 'bkash'})}
                      className={`p-4 rounded-2xl border flex flex-col items-center gap-2 transition-all ${
                        formData.paymentMethod === 'bkash' 
                          ? 'border-[#D12053] bg-[#D12053]/10 text-[#D12053]' 
                          : 'border-white/10 bg-white/5 text-gray-400 hover:border-white/20'
                      }`}
                    >
                      <CreditCard size={24} />
                      <span className="text-xs font-bold">bKash</span>
                    </button>
                  </div>
                </div>

                <button 
                  disabled={isSubmitting || items.length === 0}
                  className="w-full bg-primary hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 rounded-2xl font-bold transition-all shadow-lg shadow-primary/20"
                >
                  {isSubmitting ? 'Processing...' : 'Confirm Order'}
                </button>
              </form>
            </div>

            {/* Right Side: Summary */}
            <div className="w-full md:w-80 bg-white/[0.02] p-8 border-l border-white/5 flex flex-col">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold">Order Summary</h3>
                <button onClick={onClose} className="md:hidden p-2 hover:bg-white/5 rounded-full">
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-4 mb-6">
                {items.map(item => (
                  <div key={item.id} className="flex gap-3">
                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-white/5 flex-shrink-0">
                      <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{item.name}</p>
                      <p className="text-[10px] text-gray-500">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-xs font-bold">${((item.discountPrice || item.price) * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-4 pt-6 border-t border-white/5">
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-gray-500">Voucher Code</label>
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      value={voucherCode}
                      onChange={e => setVoucherCode(e.target.value)}
                      placeholder="NEXUS10"
                      className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary"
                    />
                    <button 
                      onClick={handleApplyVoucher}
                      className="bg-white/10 hover:bg-white/20 px-3 py-2 rounded-lg text-xs font-bold transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                  {voucherError && (
                    <p className="text-[10px] text-red-500 flex items-center gap-1">
                      <AlertCircle size={10} /> {voucherError}
                    </p>
                  )}
                  {appliedVoucher && (
                    <p className="text-[10px] text-green-500 flex items-center gap-1">
                      <Ticket size={10} /> Voucher applied: {appliedVoucher.discount_percentage}% off
                    </p>
                  )}
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-gray-400">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  {appliedVoucher && (
                    <div className="flex justify-between text-green-500">
                      <span>Discount</span>
                      <span>-${discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold pt-2 border-t border-white/5">
                    <span>Total</span>
                    <span className="text-primary">${total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
};

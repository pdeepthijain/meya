'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { ordersAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import Spinner from '@/components/ui/Spinner';
import { Minus, Plus, Trash2, ShoppingCart, ArrowLeft, MapPin, CheckCircle } from 'lucide-react';

export default function CartPage() {
  const { items, chefId, chefName, total, removeItem, updateQuantity, clearCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [ordered, setOrdered] = useState(false);

  const deliveryFee = total > 0 ? 30 : 0;
  const grandTotal = total + deliveryFee;

  const handlePlaceOrder = async () => {
    if (!user) {
      toast.error('Please login to place an order');
      router.push('/auth/login');
      return;
    }
    if (!address.trim()) {
      toast.error('Please enter your delivery address');
      return;
    }

    setLoading(true);
    try {
      const res = await ordersAPI.place({
        chef_id: chefId,
        items: items.map(i => ({
          id: i.id,
          name: i.item_name,
          price: i.price,
          quantity: i.quantity,
        })),
        total_price: grandTotal,
        delivery_address: address,
        notes: notes || null,
      });

      clearCart();
      setOrdered(true);
      toast.success('Order placed successfully! 🎉');
      setTimeout(() => router.push('/dashboard'), 2000);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (ordered) {
    return (
      <div className="min-h-screen bg-cream">
        <Navbar />
        <div className="page-container py-24 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6 animate-bounce-soft">
            <CheckCircle size={40} className="text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-stone-800 font-poppins mb-2">Order Placed! 🎉</h2>
          <p className="text-stone-400">Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-cream">
        <Navbar />
        <div className="page-container py-20 text-center">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="text-xl font-bold text-stone-700 font-poppins mb-2">Your cart is empty</h2>
          <p className="text-stone-400 text-sm mb-6">Browse our amazing home chefs and add some delicious food!</p>
          <Link href="/chefs" className="btn-primary inline-flex items-center gap-2">
            <ArrowLeft size={16} /> Find Food
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      <div className="page-container py-8">
        <div className="flex items-center gap-3 mb-7">
          <Link href="/chefs" className="p-2 hover:bg-orange-50 rounded-xl transition-colors">
            <ArrowLeft size={20} className="text-stone-500" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-stone-800 font-poppins">Your Cart</h1>
            <p className="text-stone-400 text-sm">Order from <span className="font-semibold text-orange-600">{chefName}</span></p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            <div className="card p-5">
              <h2 className="font-bold text-stone-700 mb-4 font-poppins flex items-center gap-2">
                <ShoppingCart size={18} className="text-orange-500" /> Items ({items.length})
              </h2>
              <div className="divide-y divide-orange-50">
                {items.map(item => (
                  <div key={item.id} className="py-4 flex items-center gap-4">
                    <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-orange-50 flex-shrink-0">
                      {item.image_url ? (
                        <Image src={item.image_url} alt={item.item_name} fill className="object-cover" sizes="64px" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl">🍽️</div>
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-stone-800 text-sm font-poppins">{item.item_name}</p>
                      <p className="text-orange-500 font-bold text-sm">₹{item.price}</p>
                    </div>
                    <div className="flex items-center gap-2 bg-orange-50 rounded-xl p-1">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-7 h-7 bg-white rounded-lg flex items-center justify-center shadow-sm hover:bg-red-50 transition-colors">
                        <Minus size={12} className="text-red-500" />
                      </button>
                      <span className="text-sm font-bold w-5 text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-7 h-7 bg-orange-500 rounded-lg flex items-center justify-center shadow-sm hover:bg-orange-600 transition-colors">
                        <Plus size={12} className="text-white" />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-stone-700 text-sm">₹{(item.price * item.quantity).toFixed(0)}</p>
                      <button onClick={() => removeItem(item.id)} className="text-red-400 hover:text-red-600 mt-1">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery details */}
            <div className="card p-5">
              <h2 className="font-bold text-stone-700 mb-4 font-poppins flex items-center gap-2">
                <MapPin size={18} className="text-orange-500" /> Delivery Details
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1.5">Delivery Address *</label>
                  <textarea className="input-field resize-none" rows={3}
                    placeholder="Enter your full delivery address..."
                    value={address} onChange={e => setAddress(e.target.value)} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1.5">Special Instructions</label>
                  <input type="text" className="input-field"
                    placeholder="Any special requests? (optional)"
                    value={notes} onChange={e => setNotes(e.target.value)} />
                </div>
              </div>
            </div>
          </div>

          {/* Order summary */}
          <div>
            <div className="card p-5 sticky top-24 border-2 border-orange-100">
              <h2 className="font-bold text-stone-700 mb-5 font-poppins">Order Summary</h2>
              <div className="space-y-3 mb-5">
                <div className="flex justify-between text-sm">
                  <span className="text-stone-500">Subtotal</span>
                  <span className="font-medium">₹{total.toFixed(0)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-stone-500">Delivery fee</span>
                  <span className="font-medium">₹{deliveryFee}</span>
                </div>
                <div className="flex justify-between font-bold pt-3 border-t border-orange-100">
                  <span>Total</span>
                  <span className="text-orange-600 text-lg">₹{grandTotal.toFixed(0)}</span>
                </div>
              </div>

              <button onClick={handlePlaceOrder} disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60">
                {loading ? <><Spinner size="sm" /> Placing order...</> : '🎉 Place Order'}
              </button>

              <div className="mt-4 p-3 bg-green-50 rounded-xl">
                <p className="text-xs text-green-700 text-center font-medium">✓ Cash on delivery available</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import OrderStatusBadge from '@/components/order/OrderStatusBadge';
import { PageLoader } from '@/components/ui/Spinner';
import { useAuth } from '@/context/AuthContext';
import { ordersAPI } from '@/lib/api';
import { ShoppingBag, ChefHat, ArrowRight, Clock } from 'lucide-react';

export default function CustomerDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) { router.push('/auth/login'); return; }
    if (!authLoading && user?.role === 'chef') { router.push('/chef/dashboard'); return; }
    if (!authLoading && user?.role === 'admin') { router.push('/admin'); return; }
    if (user) {
      ordersAPI.getMyOrders()
        .then(res => setOrders(res.data))
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [user, authLoading]);

  if (authLoading || loading) return <><Navbar /><PageLoader /></>;

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <div className="page-container py-8">
        {/* Greeting */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-stone-800 font-poppins">
            Hey, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-stone-400 text-sm mt-1">Here's your order history</p>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <Link href="/chefs" className="card p-5 flex items-center gap-4 hover:scale-[1.01] transition-transform group">
            <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center">
              <ChefHat size={22} className="text-orange-500" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-stone-700 font-poppins">Browse Chefs</p>
              <p className="text-xs text-stone-400">Discover new home cooks near you</p>
            </div>
            <ArrowRight size={16} className="text-stone-300 group-hover:text-orange-400 transition-colors" />
          </Link>
          <Link href="/cart" className="card p-5 flex items-center gap-4 hover:scale-[1.01] transition-transform group">
            <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center">
              <ShoppingBag size={22} className="text-orange-500" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-stone-700 font-poppins">Your Cart</p>
              <p className="text-xs text-stone-400">View items in your cart</p>
            </div>
            <ArrowRight size={16} className="text-stone-300 group-hover:text-orange-400 transition-colors" />
          </Link>
        </div>

        {/* Orders */}
        <div>
          <h2 className="text-lg font-bold text-stone-700 font-poppins mb-4 flex items-center gap-2">
            <Clock size={18} className="text-orange-500" /> Order History
          </h2>

          {orders.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl">
              <div className="text-5xl mb-3">🍽️</div>
              <p className="font-semibold text-stone-600 font-poppins mb-2">No orders yet</p>
              <p className="text-stone-400 text-sm mb-5">Start by exploring our amazing home chefs!</p>
              <Link href="/chefs" className="btn-primary inline-flex items-center gap-2">
                Find Food <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map(order => (
                <div key={order.id} className="card p-5">
                  <div className="flex items-start justify-between flex-wrap gap-3">
                    <div>
                      <p className="font-semibold text-stone-800 font-poppins">
                        Order from {order.chef_name}
                      </p>
                      <p className="text-xs text-stone-400 mt-0.5">
                        {new Date(order.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <OrderStatusBadge status={order.status} />
                      <span className="font-bold text-orange-600">₹{parseFloat(order.total_price).toFixed(0)}</span>
                    </div>
                  </div>

                  {/* Items list */}
                  {order.items && (
                    <div className="mt-3 pt-3 border-t border-orange-50">
                      <div className="flex flex-wrap gap-2">
                        {(Array.isArray(order.items) ? order.items : JSON.parse(order.items)).map((item, i) => (
                          <span key={i} className="text-xs bg-orange-50 text-stone-600 px-2 py-1 rounded-lg">
                            {item.name} × {item.quantity}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {order.delivery_address && (
                    <p className="text-xs text-stone-400 mt-2">📍 {order.delivery_address}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}

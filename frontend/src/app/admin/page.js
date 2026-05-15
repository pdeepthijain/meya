'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import OrderStatusBadge from '@/components/order/OrderStatusBadge';
import { PageLoader } from '@/components/ui/Spinner';
import { useAuth } from '@/context/AuthContext';
import { adminAPI } from '@/lib/api';
import { Users, ChefHat, ShoppingBag, IndianRupee, UserCheck } from 'lucide-react';

const TABS = ['overview', 'users', 'chefs', 'orders'];

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [chefs, setChefs] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) { router.push('/auth/login'); return; }
    if (!authLoading && user?.role !== 'admin') { router.push('/dashboard'); return; }
    if (user) loadData();
  }, [user, authLoading]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, chefsRes, ordersRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getUsers(),
        adminAPI.getChefs(),
        adminAPI.getOrders(),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setChefs(chefsRes.data);
      setOrders(ordersRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) return <><Navbar /><PageLoader /></>;

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <div className="page-container py-8">
        <div className="mb-7">
          <h1 className="text-2xl font-bold text-stone-800 font-poppins">Admin Dashboard</h1>
          <p className="text-stone-400 text-sm">Platform overview and management</p>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-7">
            {[
              { label: 'Customers', value: stats.totalCustomers, icon: Users, color: 'bg-blue-50 text-blue-500' },
              { label: 'Chefs', value: stats.totalChefs, icon: ChefHat, color: 'bg-orange-50 text-orange-500' },
              { label: 'Orders', value: stats.totalOrders, icon: ShoppingBag, color: 'bg-green-50 text-green-500' },
              { label: 'Revenue', value: `₹${parseFloat(stats.totalRevenue).toFixed(0)}`, icon: IndianRupee, color: 'bg-purple-50 text-purple-500' },
            ].map((s, i) => (
              <div key={i} className="card p-5 flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${s.color}`}>
                  <s.icon size={22} />
                </div>
                <div>
                  <p className="text-xl font-bold text-stone-800 font-poppins">{s.value}</p>
                  <p className="text-xs text-stone-400">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 bg-orange-50 rounded-2xl p-1.5 mb-7 w-fit overflow-x-auto">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-shrink-0 px-5 py-2.5 rounded-xl text-sm font-semibold capitalize transition-all ${
                tab === t ? 'bg-white text-orange-600 shadow-md' : 'text-stone-400 hover:text-stone-600'
              }`}>{t}</button>
          ))}
        </div>

        {/* Overview */}
        {tab === 'overview' && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="card p-5">
              <h3 className="font-bold text-stone-700 mb-4 font-poppins">Recent Orders</h3>
              <div className="space-y-3">
                {orders.slice(0, 5).map(o => (
                  <div key={o.id} className="flex items-center justify-between py-2 border-b border-orange-50 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-stone-700">{o.customer_name} → {o.chef_name}</p>
                      <p className="text-xs text-stone-400">₹{parseFloat(o.total_price).toFixed(0)}</p>
                    </div>
                    <OrderStatusBadge status={o.status} />
                  </div>
                ))}
                {orders.length === 0 && <p className="text-stone-400 text-sm">No orders yet</p>}
              </div>
            </div>
            <div className="card p-5">
              <h3 className="font-bold text-stone-700 mb-4 font-poppins">Recent Chefs</h3>
              <div className="space-y-3">
                {chefs.slice(0, 5).map(c => (
                  <div key={c.id} className="flex items-center gap-3 py-2 border-b border-orange-50 last:border-0">
                    <div className="w-8 h-8 bg-orange-100 rounded-xl flex items-center justify-center">
                      <ChefHat size={14} className="text-orange-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-stone-700">{c.name}</p>
                      <p className="text-xs text-stone-400">{c.city || 'N/A'} · {c.speciality || 'General'}</p>
                    </div>
                    <span className={`ml-auto badge ${c.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {c.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                ))}
                {chefs.length === 0 && <p className="text-stone-400 text-sm">No chefs yet</p>}
              </div>
            </div>
          </div>
        )}

        {/* Users */}
        {tab === 'users' && (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-orange-50 border-b border-orange-100">
                  <tr>
                    {['ID', 'Name', 'Email', 'Phone', 'Role', 'Joined'].map(h => (
                      <th key={h} className="text-left px-4 py-3 font-semibold text-stone-600 text-xs uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-orange-50">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-orange-50/50 transition-colors">
                      <td className="px-4 py-3 text-stone-400">#{u.id}</td>
                      <td className="px-4 py-3 font-medium text-stone-700">{u.name}</td>
                      <td className="px-4 py-3 text-stone-500">{u.email || '—'}</td>
                      <td className="px-4 py-3 text-stone-500">{u.phone || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`badge capitalize ${u.role === 'chef' ? 'bg-orange-100 text-orange-700' : u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-stone-400 text-xs">{new Date(u.created_at).toLocaleDateString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {users.length === 0 && <p className="text-center py-10 text-stone-400">No users yet</p>}
            </div>
          </div>
        )}

        {/* Chefs */}
        {tab === 'chefs' && (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-orange-50 border-b border-orange-100">
                  <tr>
                    {['ID', 'Name', 'Speciality', 'City', 'Rating', 'Status'].map(h => (
                      <th key={h} className="text-left px-4 py-3 font-semibold text-stone-600 text-xs uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-orange-50">
                  {chefs.map(c => (
                    <tr key={c.id} className="hover:bg-orange-50/50 transition-colors">
                      <td className="px-4 py-3 text-stone-400">#{c.id}</td>
                      <td className="px-4 py-3 font-medium text-stone-700">{c.name}</td>
                      <td className="px-4 py-3 text-stone-500">{c.speciality || '—'}</td>
                      <td className="px-4 py-3 text-stone-500">{c.city || '—'}</td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-orange-600">⭐ {parseFloat(c.rating || 0).toFixed(1)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge ${c.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {c.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {chefs.length === 0 && <p className="text-center py-10 text-stone-400">No chefs yet</p>}
            </div>
          </div>
        )}

        {/* Orders */}
        {tab === 'orders' && (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-orange-50 border-b border-orange-100">
                  <tr>
                    {['ID', 'Customer', 'Chef', 'Total', 'Status', 'Payment', 'Date'].map(h => (
                      <th key={h} className="text-left px-4 py-3 font-semibold text-stone-600 text-xs uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-orange-50">
                  {orders.map(o => (
                    <tr key={o.id} className="hover:bg-orange-50/50 transition-colors">
                      <td className="px-4 py-3 text-stone-400">#{o.id}</td>
                      <td className="px-4 py-3 font-medium text-stone-700">{o.customer_name}</td>
                      <td className="px-4 py-3 text-stone-500">{o.chef_name}</td>
                      <td className="px-4 py-3 font-semibold text-orange-600">₹{parseFloat(o.total_price).toFixed(0)}</td>
                      <td className="px-4 py-3"><OrderStatusBadge status={o.status} /></td>
                      <td className="px-4 py-3">
                        <span className={`badge capitalize ${o.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {o.payment_status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-stone-400 text-xs">{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {orders.length === 0 && <p className="text-center py-10 text-stone-400">No orders yet</p>}
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

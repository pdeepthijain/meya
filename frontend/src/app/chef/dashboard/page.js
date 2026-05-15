'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import OrderStatusBadge from '@/components/order/OrderStatusBadge';
import { PageLoader } from '@/components/ui/Spinner';
import Spinner from '@/components/ui/Spinner';
import { useAuth } from '@/context/AuthContext';
import { chefsAPI, menuAPI, ordersAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit2, UtensilsCrossed, ClipboardList, User, ChevronDown, CheckCircle } from 'lucide-react';
import Image from 'next/image';

const TABS = ['orders', 'menu', 'profile'];
const CATEGORIES = ['Breakfast', 'Main Course', 'Snacks', 'Dessert', 'Beverages'];
const ORDER_STATUSES = ['confirmed', 'preparing', 'ready', 'delivered', 'cancelled'];

export default function ChefDashboard() {
  const { user, chef, loading: authLoading, updateChef } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [menu, setMenu] = useState([]);
  const [chefProfile, setChefProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [menuForm, setMenuForm] = useState({ item_name: '', description: '', price: '', category: 'Main Course', image: null });
  const [profileForm, setProfileForm] = useState({ bio: '', location: '', city: '', speciality: '', avatar: null });
  const [showMenuForm, setShowMenuForm] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) { router.push('/auth/login'); return; }
    if (!authLoading && user?.role !== 'chef') { router.push('/dashboard'); return; }
    if (user) loadDashboardData();
  }, [user, authLoading]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [ordersRes, menuRes, profileRes] = await Promise.all([
        ordersAPI.getChefOrders(),
        menuAPI.getMyMenu(),
        chefsAPI.getMyProfile(),
      ]);
      setOrders(ordersRes.data);
      setMenu(menuRes.data);
      const p = profileRes.data;
      setChefProfile(p);
      setProfileForm({ bio: p.bio || '', location: p.location || '', city: p.city || '', speciality: p.speciality || '', avatar: null });
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMenuItem = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(menuForm).forEach(([k, v]) => { if (k !== 'image' && v) fd.append(k, v); });
      if (menuForm.image) fd.append('image', menuForm.image);
      const res = await menuAPI.addItem(fd);
      setMenu(prev => [...prev, res.data]);
      setMenuForm({ item_name: '', description: '', price: '', category: 'Main Course', image: null });
      setShowMenuForm(false);
      toast.success('Menu item added!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add item');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMenuItem = async (id) => {
    if (!confirm('Delete this menu item?')) return;
    try {
      await menuAPI.deleteItem(id);
      setMenu(prev => prev.filter(i => i.id !== id));
      toast.success('Item deleted');
    } catch { toast.error('Failed to delete item'); }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      ['bio', 'location', 'city', 'speciality'].forEach(k => fd.append(k, profileForm[k] || ''));
      if (profileForm.avatar) fd.append('avatar', profileForm.avatar);
      const res = await chefsAPI.updateProfile(fd);
      setChefProfile(res.data);
      updateChef(res.data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      await ordersAPI.updateStatus(orderId, status);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
      toast.success(`Order marked as ${status}`);
    } catch { toast.error('Failed to update order status'); }
  };

  if (authLoading || loading) return <><Navbar /><PageLoader /></>;

  const pendingOrders = orders.filter(o => ['pending', 'confirmed', 'preparing'].includes(o.status));
  const completedOrders = orders.filter(o => ['ready', 'delivered', 'cancelled'].includes(o.status));

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <div className="page-container py-8">
        <div className="mb-7">
          <h1 className="text-2xl font-bold text-stone-800 font-poppins">Chef Dashboard</h1>
          <p className="text-stone-400 text-sm">Welcome back, {user?.name?.split(' ')[0]} 👨‍🍳</p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mb-7">
          {[
            { label: 'Total Orders', value: orders.length, icon: '📦' },
            { label: 'Menu Items', value: menu.length, icon: '🍱' },
            { label: 'Active', value: pendingOrders.length, icon: '⏳' },
          ].map((s, i) => (
            <div key={i} className="card p-4 text-center">
              <div className="text-2xl mb-1">{s.icon}</div>
              <p className="text-xl font-bold text-stone-800 font-poppins">{s.value}</p>
              <p className="text-xs text-stone-400">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-orange-50 rounded-2xl p-1.5 mb-7 w-fit">
          {[
            { id: 'orders', label: 'Orders', icon: ClipboardList },
            { id: 'menu', label: 'My Menu', icon: UtensilsCrossed },
            { id: 'profile', label: 'Profile', icon: User },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                tab === t.id ? 'bg-white text-orange-600 shadow-md' : 'text-stone-400 hover:text-stone-600'
              }`}>
              <t.icon size={15} /> {t.label}
            </button>
          ))}
        </div>

        {/* ORDERS TAB */}
        {tab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-3xl">
                <div className="text-5xl mb-3">📋</div>
                <p className="font-semibold text-stone-600 font-poppins">No orders yet</p>
                <p className="text-stone-400 text-sm">Orders from customers will appear here</p>
              </div>
            ) : (
              <>
                {pendingOrders.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-stone-600 text-sm mb-3 flex items-center gap-2">
                      <span className="w-2 h-2 bg-orange-400 rounded-full inline-block" /> Active Orders ({pendingOrders.length})
                    </h3>
                    {pendingOrders.map(order => <OrderCard key={order.id} order={order} onStatusChange={handleUpdateOrderStatus} />)}
                  </div>
                )}
                {completedOrders.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-stone-400 text-sm mb-3 mt-6 flex items-center gap-2">
                      <span className="w-2 h-2 bg-stone-300 rounded-full inline-block" /> Past Orders ({completedOrders.length})
                    </h3>
                    {completedOrders.map(order => <OrderCard key={order.id} order={order} onStatusChange={handleUpdateOrderStatus} />)}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* MENU TAB */}
        {tab === 'menu' && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <p className="text-sm text-stone-400">{menu.length} item{menu.length !== 1 ? 's' : ''} in your menu</p>
              <button onClick={() => setShowMenuForm(!showMenuForm)}
                className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
                <Plus size={16} /> Add Item
              </button>
            </div>

            {/* Add item form */}
            {showMenuForm && (
              <div className="card p-6 mb-5 border-2 border-orange-100 animate-slide-up">
                <h3 className="font-bold text-stone-700 mb-4 font-poppins">Add New Menu Item</h3>
                <form onSubmit={handleAddMenuItem} className="grid sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-stone-600 mb-1">Item Name *</label>
                    <input type="text" className="input-field" placeholder="e.g. Dal Makhani"
                      value={menuForm.item_name} onChange={e => setMenuForm({ ...menuForm, item_name: e.target.value })} required />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-stone-600 mb-1">Description</label>
                    <textarea className="input-field resize-none" rows={2} placeholder="Brief description of the dish"
                      value={menuForm.description} onChange={e => setMenuForm({ ...menuForm, description: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">Price (₹) *</label>
                    <input type="number" className="input-field" placeholder="120" min="1"
                      value={menuForm.price} onChange={e => setMenuForm({ ...menuForm, price: e.target.value })} required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">Category</label>
                    <select className="input-field" value={menuForm.category} onChange={e => setMenuForm({ ...menuForm, category: e.target.value })}>
                      {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-stone-600 mb-1">Food Photo</label>
                    <input type="file" accept="image/*" className="input-field text-xs"
                      onChange={e => setMenuForm({ ...menuForm, image: e.target.files[0] })} />
                  </div>
                  <div className="sm:col-span-2 flex gap-3">
                    <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 text-sm py-2">
                      {saving ? <><Spinner size="sm" /> Adding...</> : <><Plus size={15} /> Add Item</>}
                    </button>
                    <button type="button" onClick={() => setShowMenuForm(false)} className="btn-secondary text-sm py-2 px-4">Cancel</button>
                  </div>
                </form>
              </div>
            )}

            {menu.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-3xl">
                <div className="text-5xl mb-3">🍱</div>
                <p className="font-semibold text-stone-600 font-poppins mb-1">No items yet</p>
                <p className="text-stone-400 text-sm">Add your first menu item to start receiving orders</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {menu.map(item => (
                  <div key={item.id} className="card p-4 group">
                    {item.image_url && (
                      <div className="relative h-32 rounded-2xl overflow-hidden mb-3">
                        <Image src={item.image_url} alt={item.item_name} fill className="object-cover" sizes="200px" />
                      </div>
                    )}
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-stone-800 text-sm font-poppins">{item.item_name}</p>
                        <span className="text-xs text-orange-500">{item.category}</span>
                      </div>
                      <p className="font-bold text-orange-600 text-sm">₹{item.price}</p>
                    </div>
                    {item.description && <p className="text-xs text-stone-400 mt-1 line-clamp-2">{item.description}</p>}
                    <button onClick={() => handleDeleteMenuItem(item.id)}
                      className="mt-3 flex items-center gap-1 text-xs text-red-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100">
                      <Trash2 size={12} /> Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PROFILE TAB */}
        {tab === 'profile' && (
          <div className="max-w-lg">
            <div className="card p-6">
              <h3 className="font-bold text-stone-700 mb-5 font-poppins">Edit Your Profile</h3>
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">Profile Photo</label>
                  <input type="file" accept="image/*" className="input-field text-xs"
                    onChange={e => setProfileForm({ ...profileForm, avatar: e.target.files[0] })} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">Speciality / Cuisine</label>
                  <input type="text" className="input-field" placeholder="e.g. North Indian, South Indian"
                    value={profileForm.speciality} onChange={e => setProfileForm({ ...profileForm, speciality: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">City</label>
                  <input type="text" className="input-field" placeholder="e.g. Bangalore"
                    value={profileForm.city} onChange={e => setProfileForm({ ...profileForm, city: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">Area / Locality</label>
                  <input type="text" className="input-field" placeholder="e.g. Koramangala, Bangalore"
                    value={profileForm.location} onChange={e => setProfileForm({ ...profileForm, location: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">Bio</label>
                  <textarea className="input-field resize-none" rows={4}
                    placeholder="Tell customers about yourself, your cooking style, and what makes your food special..."
                    value={profileForm.bio} onChange={e => setProfileForm({ ...profileForm, bio: e.target.value })} />
                </div>
                <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                  {saving ? <><Spinner size="sm" /> Saving...</> : <><CheckCircle size={16} /> Save Changes</>}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

function OrderCard({ order, onStatusChange }) {
  const items = Array.isArray(order.items) ? order.items : JSON.parse(order.items || '[]');
  return (
    <div className="card p-5 mb-3">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <p className="font-semibold text-stone-800 font-poppins">Order #{order.id}</p>
          <p className="text-sm text-stone-500 mt-0.5">From: <span className="font-medium">{order.customer_name}</span>
            {order.customer_phone && <span className="text-stone-400"> · {order.customer_phone}</span>}
          </p>
          <p className="text-xs text-stone-400 mt-0.5">
            {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <OrderStatusBadge status={order.status} />
          <span className="font-bold text-orange-600">₹{parseFloat(order.total_price).toFixed(0)}</span>
        </div>
      </div>

      {/* Items */}
      <div className="mt-3 pt-3 border-t border-orange-50 flex flex-wrap gap-2">
        {items.map((item, i) => (
          <span key={i} className="text-xs bg-orange-50 text-stone-600 px-2 py-1 rounded-lg">
            {item.name} × {item.quantity}
          </span>
        ))}
      </div>

      {order.delivery_address && (
        <p className="text-xs text-stone-400 mt-2">📍 {order.delivery_address}</p>
      )}
      {order.notes && <p className="text-xs text-stone-400 mt-1">📝 {order.notes}</p>}

      {/* Status update */}
      {!['delivered', 'cancelled'].includes(order.status) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {['confirmed', 'preparing', 'ready', 'delivered'].filter(s => {
            const flow = ['pending', 'confirmed', 'preparing', 'ready', 'delivered'];
            return flow.indexOf(s) > flow.indexOf(order.status);
          }).slice(0, 2).map(s => (
            <button key={s} onClick={() => onStatusChange(order.id, s)}
              className="text-xs bg-orange-100 hover:bg-orange-200 text-orange-700 px-3 py-1.5 rounded-xl font-medium transition-colors capitalize">
              Mark as {s}
            </button>
          ))}
          <button onClick={() => onStatusChange(order.id, 'cancelled')}
            className="text-xs bg-red-50 hover:bg-red-100 text-red-500 px-3 py-1.5 rounded-xl font-medium transition-colors">
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}

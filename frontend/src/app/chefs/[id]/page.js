'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import MenuItemCard from '@/components/menu/MenuItemCard';
import { PageLoader } from '@/components/ui/Spinner';
import { chefsAPI } from '@/lib/api';
import { useCart } from '@/context/CartContext';
import { MapPin, Star, ChefHat, ShoppingCart, ArrowRight } from 'lucide-react';
import Link from 'next/link';

const CATEGORIES = ['All', 'Breakfast', 'Main Course', 'Snacks', 'Dessert', 'Beverages'];

export default function ChefProfilePage() {
  const { id } = useParams();
  const [chef, setChef] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const { count, total } = useCart();

  useEffect(() => {
    chefsAPI.getById(id)
      .then(res => {
        setChef(res.data.chef);
        setMenu(res.data.menu);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <><Navbar /><PageLoader /></>;
  if (!chef) return <><Navbar /><div className="page-container py-20 text-center"><p>Chef not found</p></div></>;

  const avatarUrl = chef.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(chef.name)}&background=f97316&color=fff&size=200`;

  const availableCategories = ['All', ...new Set(menu.map(i => i.category).filter(Boolean))];

  const filteredMenu = activeCategory === 'All'
    ? menu
    : menu.filter(i => i.category === activeCategory);

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      {/* Chef Hero */}
      <div className="bg-gradient-to-br from-orange-50 to-amber-50 border-b border-orange-100">
        <div className="page-container py-10">
          <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
            <div className="relative w-24 h-24 rounded-3xl overflow-hidden shadow-lg flex-shrink-0 border-4 border-white">
              <Image src={avatarUrl} alt={chef.name} fill className="object-cover" sizes="96px" />
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold text-stone-800 font-poppins">{chef.name}</h1>
                  <div className="flex flex-wrap items-center gap-3 mt-1">
                    {chef.speciality && (
                      <span className="badge bg-orange-100 text-orange-700">
                        <ChefHat size={11} /> {chef.speciality}
                      </span>
                    )}
                    {chef.location && (
                      <span className="flex items-center gap-1 text-xs text-stone-400">
                        <MapPin size={11} /> {chef.location}
                      </span>
                    )}
                    <span className="flex items-center gap-1 bg-orange-50 px-2 py-0.5 rounded-lg">
                      <Star size={12} className="text-orange-400 fill-orange-400" />
                      <span className="text-xs font-semibold text-orange-700">{parseFloat(chef.rating || 0).toFixed(1)}</span>
                      <span className="text-xs text-stone-400">({chef.total_reviews || 0})</span>
                    </span>
                  </div>
                </div>
              </div>
              {chef.bio && (
                <p className="text-stone-500 text-sm mt-2 max-w-xl leading-relaxed">{chef.bio}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="page-container py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Menu */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-stone-800 font-poppins">Today's Menu</h2>
              <span className="text-sm text-stone-400">{menu.length} items</span>
            </div>

            {/* Category filter */}
            {menu.length > 0 && (
              <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
                {availableCategories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                      activeCategory === cat
                        ? 'bg-orange-500 text-white'
                        : 'bg-white text-stone-500 hover:bg-orange-50 border border-orange-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {menu.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-3xl">
                <div className="text-5xl mb-3">🍽️</div>
                <p className="font-semibold text-stone-600 font-poppins">No menu items yet</p>
                <p className="text-stone-400 text-sm mt-1">Check back later for today's specials</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {filteredMenu.map(item => (
                  <MenuItemCard key={item.id} item={item} chefId={chef.id} chefName={chef.name} />
                ))}
              </div>
            )}
          </div>

          {/* Cart sidebar */}
          {count > 0 && (
            <div className="lg:w-64 xl:w-72">
              <div className="sticky top-24 card p-5 border-2 border-orange-100">
                <div className="flex items-center gap-2 mb-4">
                  <ShoppingCart size={18} className="text-orange-500" />
                  <h3 className="font-bold text-stone-800 font-poppins">Your Cart</h3>
                  <span className="ml-auto badge bg-orange-100 text-orange-700">{count} item{count !== 1 ? 's' : ''}</span>
                </div>
                <div className="flex items-center justify-between mb-4 pt-3 border-t border-orange-50">
                  <span className="font-medium text-stone-600 text-sm">Total</span>
                  <span className="font-bold text-orange-600 text-lg">₹{total.toFixed(0)}</span>
                </div>
                <Link href="/cart" className="btn-primary w-full flex items-center justify-center gap-2 text-sm">
                  Go to Cart <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}

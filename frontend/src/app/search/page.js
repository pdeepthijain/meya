'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { PageLoader } from '@/components/ui/Spinner';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { ordersAPI } from '@/lib/api';
import api from '@/lib/api';
import { Search, Star, MapPin, ShoppingCart, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

function SearchResults() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const { addItem } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) { setQuery(q); doSearch(q); }
  }, [searchParams]);

  const doSearch = async (q) => {
    if (!q?.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await api.get('/menu/search', { params: { q: q.trim() } });
      setResults(res.data);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(query)}`);
    doSearch(query);
  };

  const handleAdd = (item) => {
    if (!user) { toast.error('Please login to add items'); router.push('/auth/login'); return; }
    addItem(item, item.chef_id, item.chef_name);
    toast.success(`${item.item_name} added!`);
  };

  const POPULAR = ['Biryani', 'Dal Makhani', 'Dosa', 'Paneer', 'Fish Curry', 'Paratha', 'Idli', 'Haleem'];

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      <div className="bg-gradient-to-br from-orange-50 to-amber-50 border-b border-orange-100">
        <div className="page-container py-10">
          <h1 className="section-title mb-2">Search Dishes</h1>
          <p className="text-stone-400 text-sm mb-6">Find your favourite homemade dish across all our chefs</p>
          <form onSubmit={handleSearch} className="flex gap-3 max-w-xl">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-300" />
              <input type="text" className="input-field pl-9 bg-white shadow-sm"
                placeholder="Search dish name e.g. Biryani, Dosa, Dal..."
                value={query} onChange={e => setQuery(e.target.value)} autoFocus />
            </div>
            <button type="submit" className="btn-primary px-6 flex items-center gap-2">
              <Search size={15} /> Search
            </button>
          </form>

          {/* Popular searches */}
          <div className="flex flex-wrap gap-2 mt-4">
            <span className="text-xs text-stone-400 mr-1 flex items-center">Popular:</span>
            {POPULAR.map(p => (
              <button key={p} onClick={() => { setQuery(p); doSearch(p); router.push(`/search?q=${p}`); }}
                className="text-xs bg-white border border-orange-100 text-stone-600 hover:bg-orange-50 hover:text-orange-600 px-3 py-1.5 rounded-full transition-colors">
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="page-container py-8">
        {loading ? <PageLoader /> : (
          <>
            {searched && (
              <p className="text-stone-400 text-sm mb-5">
                {results.length} result{results.length !== 1 ? 's' : ''} for "<span className="font-semibold text-stone-700">{query}</span>"
              </p>
            )}

            {!searched && (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">🔍</div>
                <p className="text-stone-400">Type a dish name above to search</p>
              </div>
            )}

            {searched && results.length === 0 && (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">😔</div>
                <h3 className="font-bold text-stone-700 font-poppins mb-2">No dishes found</h3>
                <p className="text-stone-400 text-sm mb-4">Try searching for something else</p>
                <Link href="/chefs" className="btn-primary inline-flex items-center gap-2">Browse All Chefs</Link>
              </div>
            )}

            {results.length > 0 && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {results.map((item) => (
                  <div key={item.id} className="card food-card group hover:scale-[1.01] transition-all">
                    <div className="relative h-44 overflow-hidden">
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.item_name} className="w-full h-full object-cover food-card-img" />
                      ) : (
                        <div className="w-full h-full bg-orange-50 flex items-center justify-center text-5xl">🍽️</div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                      <span className="absolute top-3 left-3 badge bg-white/90 text-orange-700">{item.category}</span>
                    </div>
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-1">
                        <h3 className="font-bold text-stone-800 font-poppins">{item.item_name}</h3>
                        <span className="font-bold text-orange-600 text-lg">₹{item.price}</span>
                      </div>
                      {item.description && <p className="text-xs text-stone-400 mb-3 line-clamp-2">{item.description}</p>}

                      {/* Chef info */}
                      <Link href={`/chefs/${item.chef_id}`} className="flex items-center gap-2 mb-3 group/chef">
                        <div className="w-7 h-7 rounded-full overflow-hidden bg-orange-100">
                          <img src={item.chef_avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.chef_name)}&background=f97316&color=fff&size=50`}
                            alt={item.chef_name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-stone-700 group-hover/chef:text-orange-500 transition-colors">{item.chef_name}</p>
                          <div className="flex items-center gap-1">
                            <Star size={10} className="text-orange-400 fill-orange-400" />
                            <span className="text-xs text-stone-400">{parseFloat(item.chef_rating || 0).toFixed(1)}</span>
                            <span className="text-xs text-stone-300 mx-1">·</span>
                            <MapPin size={10} className="text-stone-300" />
                            <span className="text-xs text-stone-400">{item.chef_city}</span>
                          </div>
                        </div>
                      </Link>

                      <div className="flex items-center gap-2">
                        <button onClick={() => handleAdd(item)}
                          className="flex-1 flex items-center justify-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold py-2.5 rounded-xl transition-all active:scale-95">
                          <ShoppingCart size={13} /> Add to Cart
                        </button>
                        <Link href={`/chefs/${item.chef_id}`}
                          className="flex items-center gap-1 text-xs text-stone-400 hover:text-orange-500 transition-colors px-3 py-2.5 border border-orange-100 rounded-xl">
                          View Chef
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <Footer />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<><Navbar /><PageLoader /></>}>
      <SearchResults />
    </Suspense>
  );
}

'use client';
import { useState, useEffect } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ChefCard from '@/components/chef/ChefCard';
import { PageLoader } from '@/components/ui/Spinner';
import { chefsAPI } from '@/lib/api';
import { Search, SlidersHorizontal } from 'lucide-react';

const CITIES = ['All', 'Bangalore', 'Mumbai', 'Delhi', 'Chennai', 'Hyderabad', 'Pune'];

export default function ChefsPage() {
  const [chefs, setChefs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');

  useEffect(() => { fetchChefs(); }, []);

  const fetchChefs = async (params = {}) => {
    setLoading(true);
    try {
      const res = await chefsAPI.getAll(params);
      setChefs(res.data);
    } catch {
      setChefs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchChefs({ search: search || undefined, city: city && city !== 'All' ? city : undefined });
  };

  const handleCityFilter = (c) => {
    setCity(c);
    fetchChefs({ search: search || undefined, city: c !== 'All' ? c : undefined });
  };

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      {/* Header */}
      <div className="bg-gradient-to-br from-orange-50 to-amber-50 border-b border-orange-100">
        <div className="page-container py-10">
          <h1 className="section-title mb-1">Find Home Chefs</h1>
          <p className="text-stone-400 text-sm mb-6">Discover talented home cooks in your area</p>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="flex gap-3 max-w-xl">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-300" />
              <input
                type="text"
                className="input-field pl-9 bg-white"
                placeholder="Search by name, cuisine, location..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary px-5 flex items-center gap-2">
              <Search size={15} /> Search
            </button>
          </form>
        </div>
      </div>

      <div className="page-container py-8">
        {/* City filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-8 scrollbar-hide">
          <SlidersHorizontal size={15} className="text-stone-400 flex-shrink-0" />
          {CITIES.map(c => (
            <button
              key={c}
              onClick={() => handleCityFilter(c)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                (city === c || (c === 'All' && !city))
                  ? 'bg-orange-500 text-white shadow-md'
                  : 'bg-white text-stone-500 hover:bg-orange-50 border border-orange-100'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {loading ? (
          <PageLoader />
        ) : chefs.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">👨‍🍳</div>
            <h3 className="font-bold text-stone-700 text-lg font-poppins mb-2">No chefs found</h3>
            <p className="text-stone-400 text-sm">Try a different search or city filter</p>
          </div>
        ) : (
          <>
            <p className="text-stone-400 text-sm mb-5">{chefs.length} chef{chefs.length !== 1 ? 's' : ''} found</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {chefs.map(chef => <ChefCard key={chef.id} chef={chef} />)}
            </div>
          </>
        )}
      </div>

      <Footer />
    </div>
  );
}

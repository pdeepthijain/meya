'use client';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useState } from 'react';
import { ShoppingCart, Menu, X, ChefHat, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const router = useRouter();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    router.push('/');
    setDropdownOpen(false);
  };

  const dashboardPath = user?.role === 'chef' ? '/chef/dashboard' : user?.role === 'admin' ? '/admin' : '/dashboard';

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-orange-100 shadow-sm">
      <div className="page-container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-orange-500 rounded-xl flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <ChefHat size={20} className="text-white" />
            </div>
            <span className="text-xl font-bold text-stone-800 font-poppins">
              mey<span className="text-orange-500">a</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/chefs" className="text-stone-600 hover:text-orange-500 font-medium transition-colors text-sm">
              Find Chefs
            </Link>
            {!user && (
              <Link href="/auth/signup?role=chef" className="text-stone-600 hover:text-orange-500 font-medium transition-colors text-sm">
                Become a Chef
              </Link>
            )}
            {user && (
              <Link href={dashboardPath} className="text-stone-600 hover:text-orange-500 font-medium transition-colors text-sm">
                Dashboard
              </Link>
            )}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            {/* Cart (customers only) */}
            {(!user || user.role === 'customer') && (
              <Link href="/cart" className="relative p-2 hover:bg-orange-50 rounded-xl transition-colors">
                <ShoppingCart size={22} className="text-stone-700" />
                {count > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-orange-500 text-white text-xs font-bold rounded-full flex items-center justify-center animate-bounce-soft">
                    {count}
                  </span>
                )}
              </Link>
            )}

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 bg-orange-50 hover:bg-orange-100 rounded-xl px-3 py-2 transition-colors"
                >
                  <div className="w-7 h-7 bg-orange-500 rounded-lg flex items-center justify-center">
                    <User size={14} className="text-white" />
                  </div>
                  <span className="text-sm font-medium text-stone-700 hidden sm:block max-w-[100px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                </button>
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-orange-100 overflow-hidden z-50 animate-fade-in">
                    <div className="px-4 py-3 border-b border-orange-50">
                      <p className="text-xs text-stone-400 font-medium uppercase tracking-wide">Signed in as</p>
                      <p className="text-sm font-semibold text-stone-700 truncate">{user.name}</p>
                      <span className="badge bg-orange-100 text-orange-700 mt-1">{user.role}</span>
                    </div>
                    <Link
                      href={dashboardPath}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 text-sm text-stone-600 hover:bg-orange-50 transition-colors"
                    >
                      <LayoutDashboard size={15} /> Dashboard
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50 transition-colors w-full"
                    >
                      <LogOut size={15} /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link href="/auth/login" className="text-sm font-medium text-stone-600 hover:text-orange-500 px-3 py-2 rounded-xl transition-colors">
                  Login
                </Link>
                <Link href="/auth/signup" className="btn-primary text-sm py-2 px-4">
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-2 hover:bg-orange-50 rounded-xl"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-orange-100 bg-white animate-fade-in">
          <div className="px-4 py-4 space-y-3">
            <Link href="/chefs" className="block text-stone-600 font-medium py-2" onClick={() => setMobileOpen(false)}>Find Chefs</Link>
            {!user && <Link href="/auth/signup?role=chef" className="block text-stone-600 font-medium py-2" onClick={() => setMobileOpen(false)}>Become a Chef</Link>}
            {user && <Link href={dashboardPath} className="block text-stone-600 font-medium py-2" onClick={() => setMobileOpen(false)}>Dashboard</Link>}
            {!user && (
              <div className="flex gap-2 pt-2">
                <Link href="/auth/login" className="btn-secondary flex-1 text-center text-sm py-2" onClick={() => setMobileOpen(false)}>Login</Link>
                <Link href="/auth/signup" className="btn-primary flex-1 text-center text-sm py-2" onClick={() => setMobileOpen(false)}>Sign Up</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

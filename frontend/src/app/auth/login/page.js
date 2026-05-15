'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { authAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { ChefHat, Eye, EyeOff, Mail, Phone } from 'lucide-react';
import Spinner from '@/components/ui/Spinner';

export default function LoginPage() {
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const isPhone = /^\d{10}$/.test(form.identifier.trim());

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = isPhone
        ? { phone: form.identifier.trim(), password: form.password }
        : { email: form.identifier.trim(), password: form.password };

      const res = await authAPI.login(payload);
      const { user, chef, token } = res.data;
      login(user, chef, token);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}! 👋`);

      if (user.role === 'chef') router.push('/chef/dashboard');
      else if (user.role === 'admin') router.push('/admin');
      else router.push('/chefs');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center shadow-lg">
              <ChefHat size={24} className="text-white" />
            </div>
          </Link>
          <h1 className="text-2xl font-bold text-stone-800 font-poppins">Welcome back</h1>
          <p className="text-stone-400 text-sm mt-1">Sign in to your Meya account</p>
        </div>

        {/* Card */}
        <div className="card p-8 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Email or Phone</label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-300">
                  {isPhone ? <Phone size={16} /> : <Mail size={16} />}
                </div>
                <input
                  type="text"
                  className="input-field pl-9"
                  placeholder="email@example.com or 9876543210"
                  value={form.identifier}
                  onChange={e => setForm({ ...form, identifier: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input-field pr-10"
                  placeholder="Your password"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60">
              {loading ? <><Spinner size="sm" /> Signing in...</> : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-stone-400">
              Don't have an account?{' '}
              <Link href="/auth/signup" className="text-orange-500 font-semibold hover:underline">Sign up</Link>
            </p>
          </div>

          {/* Demo credentials */}
          <div className="mt-6 p-4 bg-orange-50 rounded-2xl">
            <p className="text-xs font-semibold text-orange-700 mb-2">🧪 Demo Credentials</p>
            <div className="space-y-1 text-xs text-stone-500">
              <p>Customer: <span className="font-mono text-stone-700">rahul@meya.in / customer123</span></p>
              <p>Chef: <span className="font-mono text-stone-700">priya@meya.in / chef123</span></p>
              <p>Admin: <span className="font-mono text-stone-700">admin@meya.in / admin123</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

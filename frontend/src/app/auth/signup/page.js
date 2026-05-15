'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { authAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { ChefHat, Eye, EyeOff, User, Mail, Phone } from 'lucide-react';
import Spinner from '@/components/ui/Spinner';

export default function SignupPage() {
  const searchParams = useSearchParams();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'customer' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const role = searchParams.get('role');
    if (role === 'chef') setForm(f => ({ ...f, role: 'chef' }));
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email && !form.phone) {
      toast.error('Please provide email or phone number');
      return;
    }
    setLoading(true);
    try {
      const payload = { name: form.name, password: form.password, role: form.role };
      if (form.email) payload.email = form.email;
      if (form.phone) payload.phone = form.phone;

      const res = await authAPI.signup(payload);
      const { user, token } = res.data;
      login(user, null, token);
      toast.success(`Welcome to Meya, ${user.name.split(' ')[0]}! 🎉`);

      if (user.role === 'chef') router.push('/chef/dashboard');
      else router.push('/chefs');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center shadow-lg">
              <ChefHat size={24} className="text-white" />
            </div>
          </Link>
          <h1 className="text-2xl font-bold text-stone-800 font-poppins">Create your account</h1>
          <p className="text-stone-400 text-sm mt-1">Join the Meya community today</p>
        </div>

        <div className="card p-8 shadow-xl">
          {/* Role toggle */}
          <div className="flex gap-2 bg-orange-50 rounded-2xl p-1.5 mb-6">
            {['customer', 'chef'].map(role => (
              <button
                key={role}
                type="button"
                onClick={() => setForm(f => ({ ...f, role }))}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all capitalize ${
                  form.role === role
                    ? 'bg-white text-orange-600 shadow-md'
                    : 'text-stone-400 hover:text-stone-600'
                }`}
              >
                {role === 'chef' ? '👨‍🍳 ' : '🛍️ '}{role === 'chef' ? 'Become a Chef' : 'I\'m a Customer'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-300" />
                <input type="text" className="input-field pl-9" placeholder="Your full name"
                  value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-300" />
                <input type="email" className="input-field pl-9" placeholder="you@example.com"
                  value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                Phone Number <span className="text-stone-300 font-normal">(optional if email provided)</span>
              </label>
              <div className="relative">
                <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-300" />
                <input type="tel" className="input-field pl-9" placeholder="10-digit mobile number"
                  value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Password</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} className="input-field pr-10"
                  placeholder="Min. 8 characters" value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })} required minLength={6} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {form.role === 'chef' && (
              <div className="p-4 bg-orange-50 rounded-2xl border border-orange-100">
                <p className="text-xs text-orange-700 font-semibold mb-1">🍳 Joining as a Chef</p>
                <p className="text-xs text-stone-500">You'll be able to create your profile, add your daily menu, and receive orders right away.</p>
              </div>
            )}

            <button type="submit" disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 mt-2 disabled:opacity-60">
              {loading ? <><Spinner size="sm" /> Creating account...</> : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-stone-400">
              Already have an account?{' '}
              <Link href="/auth/login" className="text-orange-500 font-semibold hover:underline">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

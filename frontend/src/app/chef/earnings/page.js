'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { PageLoader } from '@/components/ui/Spinner';
import { useAuth } from '@/context/AuthContext';
import { ordersAPI } from '@/lib/api';
import { TrendingUp, IndianRupee, ShoppingBag, Star, ArrowLeft, Calendar, Award } from 'lucide-react';

function EarningsBar({ label, value, max, color = 'bg-orange-500' }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-stone-400 w-8 text-right">{label}</span>
      <div className="flex-1 bg-orange-50 rounded-full h-3 overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-700`} style={{width:`${pct}%`}} />
      </div>
      <span className="text-xs font-semibold text-stone-600 w-16 text-right">₹{value.toLocaleString()}</span>
    </div>
  );
}

export default function ChefEarnings() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) { router.push('/auth/login'); return; }
    if (!authLoading && user?.role !== 'chef') { router.push('/dashboard'); return; }
    if (user) {
      ordersAPI.getChefOrders()
        .then(res => setOrders(res.data))
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [user, authLoading]);

  if (authLoading || loading) return <><Navbar /><PageLoader /></>;

  const paidOrders = orders.filter(o => o.payment_status === 'paid' || o.status === 'delivered');
  const totalEarnings = paidOrders.reduce((s, o) => s + parseFloat(o.total_price), 0);
  const platformFee = totalEarnings * 0.1;
  const netEarnings = totalEarnings - platformFee;

  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();

  const monthlyEarnings = paidOrders.reduce((acc, o) => {
    const d = new Date(o.created_at);
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
    acc[key] = (acc[key] || 0) + parseFloat(o.total_price);
    return acc;
  }, {});

  const weeklyData = [0,1,2,3,4,5,6].map(d => {
    const day = new Date(); day.setDate(day.getDate() - d);
    const dayStr = day.toLocaleDateString('en-CA');
    const total = paidOrders.filter(o => o.created_at?.startsWith(dayStr)).reduce((s,o) => s+parseFloat(o.total_price),0);
    return { label: day.toLocaleDateString('en-IN',{weekday:'short'}), value: total };
  }).reverse();

  const maxWeekly = Math.max(...weeklyData.map(d => d.value), 1);

  const topItems = paidOrders.flatMap(o => {
    try { return Array.isArray(o.items) ? o.items : JSON.parse(o.items || '[]'); } catch { return []; }
  }).reduce((acc, item) => {
    acc[item.name] = (acc[item.name] || 0) + (item.price * item.quantity);
    return acc;
  }, {});
  const topItemsSorted = Object.entries(topItems).sort((a,b) => b[1]-a[1]).slice(0,5);
  const maxItemVal = topItemsSorted[0]?.[1] || 1;

  const thisMonthEarnings = paidOrders
    .filter(o => { const d = new Date(o.created_at); return d.getMonth()===thisMonth && d.getFullYear()===thisYear; })
    .reduce((s,o) => s+parseFloat(o.total_price), 0);

  const avgOrderValue = paidOrders.length ? (totalEarnings / paidOrders.length) : 0;

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <div className="page-container py-8">
        <div className="flex items-center gap-3 mb-7">
          <Link href="/chef/dashboard" className="p-2 hover:bg-orange-50 rounded-xl transition-colors">
            <ArrowLeft size={20} className="text-stone-500" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-stone-800 font-poppins">Earnings Dashboard</h1>
            <p className="text-stone-400 text-sm">Track your income and performance</p>
          </div>
        </div>

        {/* Top stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Earned', value: `₹${totalEarnings.toFixed(0)}`, sub: 'gross earnings', icon: IndianRupee, color: 'bg-green-50 text-green-600', bold: true },
            { label: 'Net Payout', value: `₹${netEarnings.toFixed(0)}`, sub: 'after 10% platform fee', icon: TrendingUp, color: 'bg-orange-50 text-orange-600', bold: true },
            { label: 'This Month', value: `₹${thisMonthEarnings.toFixed(0)}`, sub: 'current month', icon: Calendar, color: 'bg-blue-50 text-blue-600' },
            { label: 'Total Orders', value: paidOrders.length, sub: `avg ₹${avgOrderValue.toFixed(0)}/order`, icon: ShoppingBag, color: 'bg-purple-50 text-purple-600' },
          ].map((s, i) => (
            <div key={i} className="card p-5">
              <div className={`w-10 h-10 ${s.color} rounded-2xl flex items-center justify-center mb-3`}>
                <s.icon size={18} />
              </div>
              <p className={`${s.bold ? 'text-2xl' : 'text-xl'} font-black text-stone-800 font-poppins`}>{s.value}</p>
              <p className="text-xs text-stone-500 mt-0.5">{s.label}</p>
              <p className="text-xs text-stone-300">{s.sub}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          {/* Weekly earnings chart */}
          <div className="card p-6">
            <h3 className="font-bold text-stone-700 font-poppins mb-5 flex items-center gap-2">
              <TrendingUp size={18} className="text-orange-500" /> Last 7 Days
            </h3>
            <div className="space-y-3">
              {weeklyData.map((d, i) => (
                <EarningsBar key={i} label={d.label} value={d.value} max={maxWeekly} />
              ))}
            </div>
            {weeklyData.every(d => d.value === 0) && (
              <p className="text-center text-stone-400 text-sm py-4">No orders this week yet</p>
            )}
          </div>

          {/* Top selling items */}
          <div className="card p-6">
            <h3 className="font-bold text-stone-700 font-poppins mb-5 flex items-center gap-2">
              <Award size={18} className="text-orange-500" /> Top Selling Items
            </h3>
            {topItemsSorted.length === 0 ? (
              <p className="text-center text-stone-400 text-sm py-8">No data yet</p>
            ) : (
              <div className="space-y-3">
                {topItemsSorted.map(([name, val], i) => (
                  <div key={i}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-stone-700 flex items-center gap-2">
                        <span className="text-orange-400 font-bold text-xs">#{i+1}</span> {name}
                      </span>
                      <span className="text-sm font-bold text-orange-600">₹{val.toLocaleString()}</span>
                    </div>
                    <div className="w-full bg-orange-50 rounded-full h-2">
                      <div className="h-full bg-gradient-to-r from-orange-400 to-orange-500 rounded-full transition-all duration-700"
                        style={{width:`${(val/maxItemVal)*100}%`}} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Monthly breakdown */}
        <div className="card p-6 mb-6">
          <h3 className="font-bold text-stone-700 font-poppins mb-5 flex items-center gap-2">
            <Calendar size={18} className="text-orange-500" /> Monthly Breakdown
          </h3>
          {Object.keys(monthlyEarnings).length === 0 ? (
            <p className="text-center text-stone-400 text-sm py-6">No earnings data yet. Start receiving orders!</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs uppercase tracking-wide text-stone-400 border-b border-orange-50">
                    <th className="text-left py-2">Month</th>
                    <th className="text-right py-2">Gross</th>
                    <th className="text-right py-2">Platform Fee (10%)</th>
                    <th className="text-right py-2 text-green-600">Net Payout</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-orange-50">
                  {Object.entries(monthlyEarnings).sort((a,b)=>b[0].localeCompare(a[0])).map(([month, gross]) => (
                    <tr key={month} className="hover:bg-orange-50/50 transition-colors">
                      <td className="py-3 font-medium text-stone-700">
                        {new Date(month+'-01').toLocaleDateString('en-IN',{month:'long', year:'numeric'})}
                      </td>
                      <td className="py-3 text-right text-stone-600">₹{gross.toFixed(0)}</td>
                      <td className="py-3 text-right text-red-400">-₹{(gross*0.1).toFixed(0)}</td>
                      <td className="py-3 text-right font-bold text-green-600">₹{(gross*0.9).toFixed(0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Tips */}
        <div className="card p-6 bg-gradient-to-br from-orange-50 to-amber-50 border-2 border-orange-100">
          <h3 className="font-bold text-stone-700 font-poppins mb-4">💡 Tips to Earn More</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              '📸 Add high-quality photos to your menu items — they get 3x more orders',
              '🕐 Update your menu every morning for freshness signals',
              '⭐ Respond to orders quickly to improve your rating',
              '🎯 Specialise in 5-8 dishes rather than a long menu',
            ].map((tip, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-stone-600 bg-white rounded-2xl p-3">
                <span className="text-base leading-tight">{tip.slice(0,2)}</span>
                <span>{tip.slice(2)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

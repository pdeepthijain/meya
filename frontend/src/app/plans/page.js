'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import useScrollReveal from '@/hooks/useScrollReveal';
import { useAuth } from '@/context/AuthContext';
import { CheckCircle, Zap, Star, Crown, ArrowRight, X } from 'lucide-react';
import toast from 'react-hot-toast';

const PLANS = [
  {
    id: 'weekly',
    name: 'Weekly',
    icon: '🌱',
    price: 1000,
    priceDisplay: '₹1,000',
    period: 'per week',
    perDay: '₹143/day',
    color: 'border-stone-200',
    btnClass: 'btn-secondary',
    features: [
      '7 meals from any chef',
      'Access to all menus',
      '5% discount on orders',
      'Priority customer support',
      'Cancel anytime',
    ],
    notIncluded: ['Free delivery', 'Exclusive chef menus', 'Dedicated meal planner'],
  },
  {
    id: 'monthly',
    name: 'Monthly',
    icon: '🔥',
    price: 3000,
    priceDisplay: '₹3,000',
    period: 'per month',
    perDay: '₹100/day',
    popular: true,
    color: 'border-orange-500',
    btnClass: 'btn-primary',
    badge: 'Most Popular',
    features: [
      '30 meals from any chef',
      'Access to all menus',
      '15% discount on all orders',
      'Free delivery on all orders',
      'Priority customer support',
      'Exclusive chef menus',
      'Cancel anytime',
    ],
    notIncluded: ['Dedicated meal planner'],
    savings: 'Save ₹750 vs weekly',
  },
  {
    id: 'yearly',
    name: 'Yearly',
    icon: '👑',
    price: 8000,
    priceDisplay: '₹8,000',
    period: 'per year',
    perDay: '₹22/day',
    color: 'border-stone-800',
    btnClass: '',
    badge: 'Best Value',
    features: [
      'Unlimited meals all year',
      'Access to all menus',
      '25% discount on all orders',
      'Free delivery always',
      '24/7 priority support',
      'Exclusive chef menus',
      'Dedicated meal planner',
      'Early access to new chefs',
      'Cancel anytime',
    ],
    savings: 'Save ₹4,000 vs monthly',
  },
];

const FAQS = [
  { q: 'How does the subscription work?', a: 'Once you subscribe to a plan, you get a discount code that applies automatically at checkout. Your plan renews at the end of each period.' },
  { q: 'Can I cancel my subscription?', a: 'Yes, you can cancel anytime. Your benefits continue until the end of the paid period.' },
  { q: 'Can I switch plans?', a: 'Absolutely. You can upgrade or downgrade your plan at any time. Prorated adjustments are handled automatically.' },
  { q: 'Do I need to order every day?', a: 'No! The plan just gives you discounts and meal credits. Use them at your own pace within the subscription period.' },
];

export default function PlansPage() {
  useScrollReveal();
  const { user } = useAuth();
  const [selected, setSelected] = useState(null);
  const [activeFaq, setActiveFaq] = useState(null);

  const handleSubscribe = (plan) => {
    if (!user) {
      toast.error('Please sign in to subscribe');
      return;
    }
    setSelected(plan.id);
    toast.success(`${plan.name} plan selected! 🎉 Use code ${plan.id.toUpperCase()}${plan.price} at checkout for your discount.`);
  };

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900 py-20">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 left-1/4 w-72 h-72 bg-orange-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-56 h-56 bg-orange-400/10 rounded-full blur-3xl" />
        </div>
        <div className="page-container relative text-center">
          <div className="inline-flex items-center gap-2 bg-orange-500/20 text-orange-400 rounded-full px-4 py-1.5 text-sm font-semibold mb-6">
            <Zap size={14} /> Save up to 33% with a plan
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white font-poppins mb-4">
            Choose Your <span className="text-orange-400">Meal Plan</span>
          </h1>
          <p className="text-stone-400 text-lg max-w-md mx-auto">
            Homemade food, every day. Subscribe and save — the more you commit, the more you save.
          </p>
        </div>
      </div>

      {/* Plans */}
      <div className="page-container py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {PLANS.map((plan, i) => (
            <div key={plan.id}
              className={`reveal relative card border-2 ${plan.color} transition-all duration-300 hover:scale-[1.02] ${plan.popular ? 'plan-popular md:-mt-4 md:mb-4' : ''} ${selected === plan.id ? 'ring-4 ring-orange-400 ring-offset-2' : ''}`}
              style={{transitionDelay:`${i*100}ms`}}>
              {plan.badge && (
                <div className={`absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full text-xs font-bold shadow-lg ${plan.popular ? 'bg-orange-500 text-white' : 'bg-stone-800 text-white'}`}>
                  {plan.popular ? '⭐ ' : '👑 '}{plan.badge}
                </div>
              )}
              <div className={`p-6 ${plan.popular ? 'bg-gradient-to-b from-orange-50 to-white' : ''}`}>
                <div className="text-4xl mb-3">{plan.icon}</div>
                <h3 className="text-xl font-black text-stone-800 font-poppins">{plan.name}</h3>
                <div className="mt-4 mb-2">
                  <span className="text-4xl font-black text-stone-900 font-poppins">{plan.priceDisplay}</span>
                  <span className="text-stone-400 text-sm ml-2">{plan.period}</span>
                </div>
                <p className="text-orange-500 text-sm font-semibold mb-1">{plan.perDay}</p>
                {plan.savings && (
                  <span className="badge bg-green-100 text-green-700 mb-4">{plan.savings}</span>
                )}

                <div className="my-5 space-y-2.5">
                  {plan.features.map((f, j) => (
                    <div key={j} className="flex items-center gap-2">
                      <CheckCircle size={15} className="text-green-500 flex-shrink-0" />
                      <span className="text-sm text-stone-600">{f}</span>
                    </div>
                  ))}
                  {plan.notIncluded?.map((f, j) => (
                    <div key={j} className="flex items-center gap-2 opacity-40">
                      <X size={15} className="text-stone-400 flex-shrink-0" />
                      <span className="text-sm text-stone-400 line-through">{f}</span>
                    </div>
                  ))}
                </div>

                <button onClick={() => handleSubscribe(plan)}
                  className={`w-full ${plan.id === 'yearly' ? 'bg-stone-800 hover:bg-stone-900 text-white font-semibold py-3 px-6 rounded-2xl transition-all shadow-md hover:shadow-lg active:scale-95 font-poppins' : plan.btnClass} ${selected === plan.id ? 'ring-2 ring-orange-400' : ''}`}>
                  {selected === plan.id ? '✓ Subscribed!' : `Get ${plan.name} Plan`}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Discount codes info */}
        <div className="mt-12 card p-6 bg-orange-50 border-2 border-orange-100 reveal">
          <h3 className="font-bold text-stone-800 font-poppins mb-3 flex items-center gap-2">
            <Zap size={18} className="text-orange-500" /> How Discounts Work
          </h3>
          <div className="grid sm:grid-cols-3 gap-4 text-sm text-stone-600">
            {[
              { plan: 'Weekly', code: 'WEEKLY1000', discount: '5% off every order' },
              { plan: 'Monthly', code: 'MONTHLY3000', discount: '15% off every order' },
              { plan: 'Yearly', code: 'YEARLY8000', discount: '25% off every order' },
            ].map((d, i) => (
              <div key={i} className="bg-white rounded-2xl p-4 text-center border border-orange-100">
                <p className="font-semibold text-stone-700 mb-1">{d.plan} Plan</p>
                <p className="font-mono text-orange-600 font-bold text-sm bg-orange-50 px-3 py-1 rounded-lg mb-2">{d.code}</p>
                <p className="text-xs text-stone-500">{d.discount}</p>
              </div>
            ))}
          </div>
        </div>

        {/* FAQs */}
        <div className="mt-16 reveal">
          <h2 className="section-title mb-8 text-center">Frequently Asked Questions</h2>
          <div className="max-w-2xl mx-auto space-y-3">
            {FAQS.map((faq, i) => (
              <div key={i} className="card border border-orange-100 overflow-visible">
                <button onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left">
                  <span className="font-semibold text-stone-700 text-sm">{faq.q}</span>
                  <span className={`text-orange-500 transition-transform duration-200 ${activeFaq === i ? 'rotate-45' : ''}`}>+</span>
                </button>
                {activeFaq === i && (
                  <div className="px-5 pb-5 text-sm text-stone-500 leading-relaxed border-t border-orange-50 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

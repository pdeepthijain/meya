import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { ChefHat, Star, Users, UtensilsCrossed, Heart, ArrowRight, MapPin } from 'lucide-react';

const FEATURED_DISHES = [
  { name: 'Dal Makhani', chef: 'Priya Sharma', price: '₹120', img: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&q=80', tag: 'North Indian' },
  { name: 'Masala Dosa', chef: 'Sunita Reddy', price: '₹80', img: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=300&q=80', tag: 'South Indian' },
  { name: 'Chicken Biryani', chef: 'Fatima Khan', price: '₹200', img: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=300&q=80', tag: 'Hyderabadi' },
];

const STATS = [
  { icon: Users, value: '500+', label: 'Happy Customers' },
  { icon: ChefHat, value: '50+', label: 'Home Chefs' },
  { icon: UtensilsCrossed, value: '2000+', label: 'Orders Delivered' },
  { icon: Star, value: '4.8', label: 'Average Rating' },
];

const HOW_IT_WORKS = [
  { step: '01', title: 'Browse Chefs', desc: 'Find home chefs near you with diverse cuisines and daily menus.', icon: '🔍' },
  { step: '02', title: 'Choose Your Meal', desc: 'Pick from fresh, homemade dishes prepared with love every day.', icon: '🍱' },
  { step: '03', title: 'Place Your Order', desc: 'Order safely and pay online. Your chef gets notified instantly.', icon: '✅' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-50 via-amber-50 to-cream" />
        <div className="absolute top-0 right-0 w-72 h-72 bg-orange-200/30 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-200/30 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl" />

        <div className="page-container relative py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="animate-slide-up">
              <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-700 rounded-full px-4 py-1.5 text-sm font-semibold mb-6">
                <Heart size={14} className="fill-orange-500 text-orange-500" />
                Homemade food, delivered with love
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-stone-900 leading-tight font-poppins mb-4">
                Made with care.<br />
                <span className="text-orange-500">Feels like home.</span>
              </h1>
              <p className="text-stone-500 text-lg leading-relaxed mb-8 max-w-md">
                Connect with talented home chefs in your city and enjoy fresh, affordable homemade meals — just like mom makes.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/chefs" className="btn-primary flex items-center gap-2">
                  Find Food Near Me <ArrowRight size={17} />
                </Link>
                <Link href="/auth/signup?role=chef" className="btn-secondary flex items-center gap-2">
                  <ChefHat size={17} /> Become a Chef
                </Link>
              </div>
              <div className="flex items-center gap-3 mt-8">
                <div className="flex -space-x-2">
                  {['P', 'S', 'M', 'F'].map((l, i) => (
                    <div key={i} className="w-8 h-8 bg-orange-400 rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-bold" style={{ background: ['#f97316','#ea580c','#c2410c','#9a3412'][i] }}>{l}</div>
                  ))}
                </div>
                <p className="text-sm text-stone-500"><span className="font-semibold text-stone-700">500+</span> customers love our chefs</p>
              </div>
            </div>

            {/* Featured dishes grid */}
            <div className="grid grid-cols-2 gap-4 animate-fade-in">
              <div className="grid gap-4">
                {FEATURED_DISHES.slice(0, 2).map((dish, i) => (
                  <div key={i} className="card overflow-hidden group">
                    <div className="relative h-32 overflow-hidden">
                      <Image src={dish.img} alt={dish.name} fill className="object-cover food-card-img" sizes="200px" />
                    </div>
                    <div className="p-3">
                      <p className="font-semibold text-xs text-stone-800 font-poppins">{dish.name}</p>
                      <p className="text-orange-500 text-xs font-bold">{dish.price}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-8">
                <div className="card overflow-hidden">
                  <div className="relative h-40 overflow-hidden">
                    <Image src={FEATURED_DISHES[2].img} alt={FEATURED_DISHES[2].name} fill className="object-cover food-card-img" sizes="200px" />
                  </div>
                  <div className="p-3">
                    <p className="font-semibold text-xs text-stone-800 font-poppins">{FEATURED_DISHES[2].name}</p>
                    <p className="text-orange-500 text-xs font-bold">{FEATURED_DISHES[2].price}</p>
                  </div>
                </div>
                <div className="mt-4 bg-orange-500 rounded-2xl p-4 text-white text-center">
                  <p className="text-2xl font-bold font-poppins">50+</p>
                  <p className="text-xs text-orange-100">Home Chefs</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-white border-y border-orange-100">
        <div className="page-container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map((stat, i) => (
              <div key={i} className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-orange-100 rounded-2xl mb-3">
                  <stat.icon size={22} className="text-orange-500" />
                </div>
                <p className="text-2xl font-extrabold text-stone-800 font-poppins">{stat.value}</p>
                <p className="text-xs text-stone-400 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16">
        <div className="page-container">
          <div className="text-center mb-12">
            <h2 className="section-title mb-2">How Meya Works</h2>
            <p className="text-stone-400 text-sm">Three simple steps to your next home-cooked meal</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map((step, i) => (
              <div key={i} className="text-center group">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-50 rounded-3xl text-3xl mb-4 group-hover:scale-110 transition-transform shadow-sm">
                  {step.icon}
                </div>
                <div className="text-xs font-bold text-orange-300 tracking-widest mb-1">{step.step}</div>
                <h3 className="font-bold text-stone-800 mb-2 font-poppins">{step.title}</h3>
                <p className="text-stone-400 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16">
        <div className="page-container">
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-3xl p-10 md:p-14 text-white text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/3" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/4" />
            <div className="relative">
              <ChefHat size={40} className="mx-auto mb-4 text-orange-200" />
              <h2 className="text-3xl md:text-4xl font-extrabold font-poppins mb-3">Love to Cook?</h2>
              <p className="text-orange-100 mb-8 max-w-md mx-auto text-sm leading-relaxed">
                Share your recipes with the world and earn income from the comfort of your own kitchen.
              </p>
              <Link href="/auth/signup?role=chef" className="inline-flex items-center gap-2 bg-white text-orange-600 font-bold px-8 py-3 rounded-2xl hover:bg-orange-50 transition-colors shadow-lg">
                Start Cooking Today <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

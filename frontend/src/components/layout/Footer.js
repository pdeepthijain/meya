import Link from 'next/link';
import { ChefHat, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-white mt-20">
      <div className="page-container py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-9 h-9 bg-orange-500 rounded-xl flex items-center justify-center">
                <ChefHat size={20} className="text-white" />
              </div>
              <span className="text-xl font-bold font-poppins">mey<span className="text-orange-400">a</span></span>
            </div>
            <p className="text-stone-400 text-sm leading-relaxed">
              Made with care. Feels like home.<br />
              Connecting home chefs with food lovers.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm uppercase tracking-wide text-stone-300">Explore</h4>
            <ul className="space-y-2 text-sm text-stone-400">
              <li><Link href="/chefs" className="hover:text-orange-400 transition-colors">Find Chefs</Link></li>
              <li><Link href="/auth/signup?role=chef" className="hover:text-orange-400 transition-colors">Become a Chef</Link></li>
              <li><Link href="/auth/login" className="hover:text-orange-400 transition-colors">Login</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm uppercase tracking-wide text-stone-300">Support</h4>
            <ul className="space-y-2 text-sm text-stone-400">
              <li><a href="#" className="hover:text-orange-400 transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-orange-400 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-orange-400 transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-stone-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-stone-500 text-xs">© 2024 Meya. All rights reserved.</p>
          <p className="text-stone-500 text-xs flex items-center gap-1">
            Made with <Heart size={12} className="text-orange-400 fill-orange-400" /> for home cooks everywhere
          </p>
        </div>
      </div>
    </footer>
  );
}

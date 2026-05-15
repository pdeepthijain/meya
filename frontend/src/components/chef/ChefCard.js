import Link from 'next/link';
import Image from 'next/image';
import { Star, MapPin, ChefHat } from 'lucide-react';

export default function ChefCard({ chef }) {
  const avatarUrl = chef.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(chef.name)}&background=f97316&color=fff&size=200`;

  return (
    <Link href={`/chefs/${chef.id}`}>
      <div className="card group cursor-pointer hover:scale-[1.01] transition-transform duration-200">
        {/* Avatar */}
        <div className="relative h-44 bg-gradient-to-br from-orange-100 to-amber-50 overflow-hidden">
          <Image
            src={avatarUrl}
            alt={chef.name}
            fill
            className="object-cover food-card-img"
            sizes="(max-width: 768px) 100vw, 33vw"
            onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(chef.name)}&background=f97316&color=fff&size=200`; }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
          {chef.speciality && (
            <div className="absolute top-3 left-3">
              <span className="badge bg-white/90 text-orange-700 shadow-sm">
                <ChefHat size={11} /> {chef.speciality}
              </span>
            </div>
          )}
        </div>

        <div className="p-4">
          <div className="flex items-start justify-between mb-1">
            <h3 className="font-bold text-stone-800 text-base font-poppins group-hover:text-orange-600 transition-colors">
              {chef.name}
            </h3>
            <div className="flex items-center gap-1 bg-orange-50 px-2 py-0.5 rounded-lg">
              <Star size={12} className="text-orange-400 fill-orange-400" />
              <span className="text-xs font-semibold text-orange-700">{parseFloat(chef.rating || 0).toFixed(1)}</span>
            </div>
          </div>

          {chef.location && (
            <div className="flex items-center gap-1 text-stone-400 text-xs mb-2">
              <MapPin size={11} />
              <span>{chef.location}</span>
            </div>
          )}

          {chef.bio && (
            <p className="text-xs text-stone-500 leading-relaxed line-clamp-2 mb-3">
              {chef.bio}
            </p>
          )}

          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-400">{chef.total_reviews || 0} reviews</span>
            <span className="text-xs font-semibold text-orange-500 group-hover:underline">View Menu →</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

'use client';
import Image from 'next/image';
import { Plus, Minus, ShoppingCart } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function MenuItemCard({ item, chefId, chefName }) {
  const { items, addItem, removeItem, updateQuantity } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  const cartItem = items.find(i => i.id === item.id);
  const quantity = cartItem?.quantity || 0;

  const handleAdd = () => {
    if (!user) {
      toast.error('Please login to add items to cart');
      router.push('/auth/login');
      return;
    }
    if (user.role === 'chef') {
      toast.error('Chefs cannot place orders');
      return;
    }
    const result = addItem(item, chefId, chefName);
    if (result === 'new_chef') {
      toast('Cart cleared — items from one chef only', { icon: '🔄' });
    } else {
      toast.success(`${item.item_name} added!`);
    }
  };

  return (
    <div className="food-card card group flex flex-col sm:flex-row gap-4 p-4">
      {/* Image */}
      <div className="relative w-full sm:w-24 h-28 sm:h-24 rounded-2xl overflow-hidden bg-orange-50 flex-shrink-0">
        {item.image_url ? (
          <Image
            src={item.image_url}
            alt={item.item_name}
            fill
            className="object-cover food-card-img"
            sizes="96px"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-3xl">🍽️</div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="font-semibold text-stone-800 text-sm font-poppins">{item.item_name}</h4>
              {item.category && (
                <span className="text-xs text-orange-500 font-medium">{item.category}</span>
              )}
            </div>
            <span className="font-bold text-orange-600 text-sm whitespace-nowrap">₹{item.price}</span>
          </div>
          {item.description && (
            <p className="text-xs text-stone-400 mt-1 leading-relaxed line-clamp-2">{item.description}</p>
          )}
        </div>

        {/* Add to cart */}
        <div className="flex items-center justify-end mt-3">
          {quantity === 0 ? (
            <button
              onClick={handleAdd}
              className="flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold px-3 py-1.5 rounded-xl transition-all active:scale-95"
            >
              <ShoppingCart size={13} /> Add
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-orange-50 rounded-xl p-1">
              <button
                onClick={() => updateQuantity(item.id, quantity - 1)}
                className="w-6 h-6 bg-white rounded-lg flex items-center justify-center shadow-sm hover:bg-red-50 transition-colors"
              >
                <Minus size={12} className="text-red-500" />
              </button>
              <span className="text-sm font-bold text-stone-700 min-w-[16px] text-center">{quantity}</span>
              <button
                onClick={handleAdd}
                className="w-6 h-6 bg-orange-500 rounded-lg flex items-center justify-center shadow-sm hover:bg-orange-600 transition-colors"
              >
                <Plus size={12} className="text-white" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

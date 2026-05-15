'use client';
import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [chefId, setChefId] = useState(null);
  const [chefName, setChefName] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('meya_cart');
    if (saved) {
      const parsed = JSON.parse(saved);
      setItems(parsed.items || []);
      setChefId(parsed.chefId || null);
      setChefName(parsed.chefName || '');
    }
  }, []);

  const save = (newItems, newChefId, newChefName) => {
    localStorage.setItem('meya_cart', JSON.stringify({ items: newItems, chefId: newChefId, chefName: newChefName }));
  };

  const addItem = (item, chef_id, chef_name) => {
    if (chefId && chefId !== chef_id) {
      // Different chef — clear cart
      const newItems = [{ ...item, quantity: 1 }];
      setItems(newItems);
      setChefId(chef_id);
      setChefName(chef_name);
      save(newItems, chef_id, chef_name);
      return 'new_chef';
    }

    setItems(prev => {
      const exists = prev.find(i => i.id === item.id);
      const updated = exists
        ? prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i)
        : [...prev, { ...item, quantity: 1 }];
      save(updated, chef_id, chef_name);
      return updated;
    });
    if (!chefId) {
      setChefId(chef_id);
      setChefName(chef_name);
    }
    return 'added';
  };

  const removeItem = (itemId) => {
    setItems(prev => {
      const updated = prev.filter(i => i.id !== itemId);
      save(updated, updated.length ? chefId : null, updated.length ? chefName : '');
      if (!updated.length) { setChefId(null); setChefName(''); }
      return updated;
    });
  };

  const updateQuantity = (itemId, qty) => {
    if (qty <= 0) return removeItem(itemId);
    setItems(prev => {
      const updated = prev.map(i => i.id === itemId ? { ...i, quantity: qty } : i);
      save(updated, chefId, chefName);
      return updated;
    });
  };

  const clearCart = () => {
    setItems([]);
    setChefId(null);
    setChefName('');
    localStorage.removeItem('meya_cart');
  };

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, chefId, chefName, total, count, addItem, removeItem, updateQuantity, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};

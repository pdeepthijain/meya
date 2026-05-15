const pool = require('./config/db');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function seed() {
  console.log('🌱 Seeding Meya database...');

  try {
    // Create admin user
    const adminHash = await bcrypt.hash('admin123', 12);
    await pool.query(
      `INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO NOTHING`,
      ['Admin', 'admin@meya.in', adminHash, 'admin']
    );

    // Create chef users
    const chefData = [
      { name: 'Priya Sharma', email: 'priya@meya.in', phone: '9876543210', bio: 'I cook traditional North Indian food with love. Every dish is made fresh daily using family recipes passed down through generations.', location: 'Koramangala, Bangalore', city: 'Bangalore', speciality: 'North Indian' },
      { name: 'Sunita Reddy', email: 'sunita@meya.in', phone: '9876543211', bio: 'Authentic South Indian home cook specializing in wholesome meals. My sambar and rasam are made from scratch every morning.', location: 'Indiranagar, Bangalore', city: 'Bangalore', speciality: 'South Indian' },
      { name: 'Meena Iyer', email: 'meena@meya.in', phone: '9876543212', bio: 'Kerala cuisine specialist. I bring the true taste of God\'s Own Country to your doorstep with coconut-rich curries.', location: 'HSR Layout, Bangalore', city: 'Bangalore', speciality: 'Kerala' },
      { name: 'Fatima Khan', email: 'fatima@meya.in', phone: '9876543213', bio: 'Hyderabadi home chef known for aromatic biryanis and rich curries. Cook with fresh spices sourced from local markets.', location: 'Whitefield, Bangalore', city: 'Bangalore', speciality: 'Hyderabadi' },
    ];

    const chefPassword = await bcrypt.hash('chef123', 12);

    for (const chef of chefData) {
      const userResult = await pool.query(
        `INSERT INTO users (name, email, phone, password_hash, role)
         VALUES ($1, $2, $3, $4, 'chef')
         ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
         RETURNING id`,
        [chef.name, chef.email, chef.phone, chefPassword]
      );
      const userId = userResult.rows[0].id;

      const chefResult = await pool.query(
        `INSERT INTO chefs (user_id, bio, location, city, speciality, rating, total_reviews)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (user_id) DO UPDATE SET bio = EXCLUDED.bio
         RETURNING id`,
        [userId, chef.bio, chef.location, chef.city, chef.speciality,
          (3.5 + Math.random() * 1.5).toFixed(1), Math.floor(Math.random() * 80 + 20)]
      );
      const chefId = chefResult.rows[0].id;

      // Seed menus per chef
      const menus = getMenusForChef(chef.speciality, chefId);
      for (const item of menus) {
        await pool.query(
          `INSERT INTO menus (chef_id, item_name, description, price, category, image_url)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [chefId, item.item_name, item.description, item.price, item.category, item.image_url]
        );
      }
    }

    // Create a customer user
    const customerHash = await bcrypt.hash('customer123', 12);
    await pool.query(
      `INSERT INTO users (name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, 'customer') ON CONFLICT (email) DO NOTHING`,
      ['Rahul Verma', 'rahul@meya.in', '9123456789', customerHash]
    );

    console.log('✅ Seed complete!');
    console.log('\n📋 Test Credentials:');
    console.log('  Admin:    admin@meya.in    / admin123');
    console.log('  Chef:     priya@meya.in    / chef123');
    console.log('  Customer: rahul@meya.in    / customer123');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
}

function getMenusForChef(speciality, chefId) {
  const menuMap = {
    'North Indian': [
      { item_name: 'Dal Makhani', description: 'Slow-cooked black lentils in rich tomato and butter gravy', price: 120, category: 'Main Course', image_url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400' },
      { item_name: 'Paneer Butter Masala', description: 'Cottage cheese cubes in velvety tomato-cream sauce', price: 150, category: 'Main Course', image_url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400' },
      { item_name: 'Aloo Paratha', description: 'Whole wheat flatbread stuffed with spiced potatoes, served with curd', price: 60, category: 'Breakfast', image_url: 'https://images.unsplash.com/photo-1604579839072-8b2e31edee23?w=400' },
      { item_name: 'Rajma Chawal', description: 'Kidney beans curry with steamed basmati rice — pure comfort food', price: 110, category: 'Main Course', image_url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400' },
      { item_name: 'Kheer', description: 'Classic rice pudding with cardamom, saffron and dry fruits', price: 70, category: 'Dessert', image_url: 'https://images.unsplash.com/photo-1561445625-b5b4e3b20a70?w=400' },
    ],
    'South Indian': [
      { item_name: 'Idli Sambar (3 pcs)', description: 'Steamed rice cakes with lentil soup and coconut chutney', price: 60, category: 'Breakfast', image_url: 'https://images.unsplash.com/photo-1630383249896-483b0e413b0c?w=400' },
      { item_name: 'Masala Dosa', description: 'Crispy rice crepe with spiced potato filling and chutneys', price: 80, category: 'Breakfast', image_url: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400' },
      { item_name: 'South Indian Thali', description: 'Rice, rasam, sambar, 2 curries, papad and pickle', price: 160, category: 'Main Course', image_url: 'https://images.unsplash.com/photo-1546833998-877b37c2e5c6?w=400' },
      { item_name: 'Lemon Rice', description: 'Tangy turmeric-infused rice with peanuts and curry leaves', price: 90, category: 'Main Course', image_url: 'https://images.unsplash.com/photo-1516714435131-44d6b64dc6a2?w=400' },
      { item_name: 'Filter Coffee', description: 'Traditional South Indian filter coffee in a steel tumbler', price: 30, category: 'Beverages', image_url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400' },
    ],
    'Kerala': [
      { item_name: 'Kerala Fish Curry', description: 'Fresh fish in tangy coconut milk and kodampuli gravy', price: 180, category: 'Main Course', image_url: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400' },
      { item_name: 'Appam with Stew', description: 'Lacy rice hoppers with vegetable or chicken coconut stew', price: 120, category: 'Breakfast', image_url: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400' },
      { item_name: 'Puttu & Kadala Curry', description: 'Steamed rice cylinders with black chickpea curry', price: 90, category: 'Breakfast', image_url: 'https://images.unsplash.com/photo-1631515242808-497c3fbd3972?w=400' },
      { item_name: 'Sadya Thali', description: 'Traditional Kerala feast on banana leaf with 8 dishes', price: 220, category: 'Main Course', image_url: 'https://images.unsplash.com/photo-1567337710282-00832b415979?w=400' },
      { item_name: 'Payasam', description: 'Vermicelli cooked in coconut milk with jaggery and cardamom', price: 80, category: 'Dessert', image_url: 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=400' },
    ],
    'Hyderabadi': [
      { item_name: 'Chicken Dum Biryani', description: 'Aromatic long-grain rice layered with spiced chicken, slow-cooked on dum', price: 200, category: 'Main Course', image_url: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400' },
      { item_name: 'Veg Biryani', description: 'Fragrant basmati rice with seasonal vegetables and whole spices', price: 150, category: 'Main Course', image_url: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=400' },
      { item_name: 'Mirchi Ka Salan', description: 'Green chilli curry cooked in peanut-sesame gravy', price: 110, category: 'Main Course', image_url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400' },
      { item_name: 'Double Ka Meetha', description: 'Hyderabadi bread pudding with rabri, saffron and dry fruits', price: 90, category: 'Dessert', image_url: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400' },
      { item_name: 'Haleem', description: 'Slow-cooked meat and lentil porridge, a Hyderabadi classic', price: 170, category: 'Main Course', image_url: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400' },
    ],
  };
  return menuMap[speciality] || [];
}

seed();

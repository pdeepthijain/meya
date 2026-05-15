# 🍱 Meya — Homemade Food Marketplace
> **Made with care. Feels like home.**

## ✅ Pre-configured with:
- **Supabase** PostgreSQL database (cloud-hosted, no local DB needed)
- **Cloudinary** image uploads (for chef photos & food images)
- **JWT** authentication
- **Cash on delivery** payment flow

---

## 🚀 Run in 4 Steps

### Step 1 — Install dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

### Step 2 — Set up database schema
Go to your **Supabase dashboard** → SQL Editor → paste and run the contents of `backend/schema.sql`

Then seed sample data:
```bash
cd backend && npm run seed
```

### Step 3 — Run backend
```bash
cd backend && npm run dev
# Runs on http://localhost:5000
```

### Step 4 — Run frontend (new terminal)
```bash
cd frontend && npm run dev
# Runs on http://localhost:3000
```

Open **http://localhost:3000** 🎉

---

## 🧪 Demo Login Credentials
| Role     | Email              | Password      |
|----------|--------------------|---------------|
| Admin    | admin@meya.in      | admin123      |
| Chef     | priya@meya.in      | chef123       |
| Customer | rahul@meya.in      | customer123   |

---

## 🌐 Pages
| Page | URL |
|---|---|
| Landing | `/` |
| Browse Chefs | `/chefs` |
| Chef Profile + Menu | `/chefs/:id` |
| Cart & Checkout | `/cart` |
| Customer Dashboard | `/dashboard` |
| Chef Dashboard | `/chef/dashboard` |
| Admin Dashboard | `/admin` |

---

## 📁 Structure
```
meya/
├── backend/
│   ├── src/
│   │   ├── config/       # DB (Supabase) + Cloudinary
│   │   ├── controllers/  # auth, chef, menu, order, admin
│   │   ├── middleware/   # JWT auth
│   │   └── routes/       # Express routes
│   ├── schema.sql        # Run this in Supabase SQL editor
│   ├── .env              # Pre-filled ✅
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/          # All pages (Next.js App Router)
│   │   ├── components/   # Navbar, Footer, Cards, etc.
│   │   ├── context/      # Auth + Cart state
│   │   └── lib/          # API client (axios)
│   ├── .env.local        # Pre-filled ✅
│   └── package.json
└── README.md
```

---

## 🔧 Credentials (pre-filled in .env files)
- **Supabase**: kfzpjbwtjvpdwpfcpeau
- **Cloudinary**: dtwelkdfw
- **JWT**: auto-generated secret


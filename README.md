# 🍗 The KrunchEez — Full Restaurant Management System

> **🌐 Live Website:** [thekruncheez.com](https://thekruncheez.com)

A complete, production-ready restaurant web platform built for **The KrunchEez, Peshawar** — covering everything from customer ordering to full restaurant management. Built with React.js, Firebase, and Tailwind CSS.

---

## ✨ Features Overview

### 🌐 Public Website (6 Pages)
- Branded landing page with hero banner, food slideshow, popular items & deals
- Full online menu — categories, search, real-time Firestore loading, Add to Cart
- Combo deals & offers page with direct cart add
- About Us — restaurant story, stats, values & team
- Locations — branch addresses, phone numbers, hours, Google Maps embed
- Contact page — form with Firebase storage + WhatsApp notification to admin

### 🛒 Online Ordering System
- Cart with add/remove, quantity control, real-time price calculation, localStorage persistence
- **3 order types:** Home Delivery / Self Pickup / Dine-In
- Checkout with saved addresses, area/sector dropdown, promo code, loyalty card (10% off)
- Cash on Delivery & Card payment
- Real-time order tracking: `Pending → Confirmed → Preparing → Out for Delivery → Delivered`
- WhatsApp notification to admin on every new order

### 👤 Customer Portal
- Dashboard with order stats, loyalty points, saved addresses
- Full order history with status filter & order tracking
- Multiple saved addresses (Home, Work) with auto-fill at checkout
- **Loyalty Points System** — Rs.10 = 1 point, 8 reward tiers (Free Drink → Free Platter)
- **Digital Loyalty Card** — Bronze / Silver / Gold tiers, QR code, downloadable PNG
- Order reviews — 5-star + 4 aspect ratings (Food / Delivery / Packaging / Value)
- Google & Email login, forgot password support

### 🖥️ Admin Panel (13 Modules)
| Module | Features |
|---|---|
| Dashboard | Today's orders, revenue, pending queue, real-time notifications 🔔 |
| Orders Management | Real-time orders, status updates, WhatsApp to customer, VIP badges |
| POS / Billing | Walk-in orders, cart, discount, thermal receipt print |
| Menu Management | Add/edit/delete items, category control, live toggle |
| Sales & Reports | Revenue vs Expenses, Net P&L, 7-day chart, CSV export |
| Analytics | Revenue, top 5 items, avg order value, delivery rate |
| Daily Expenses | 13 categories, period filter, CSV export |
| Suppliers | Supplier profiles, payment records, history |
| Staff Management | Profiles, monthly salary, bonus/fine, net salary auto-calc |
| Promo Codes | % or flat discount, min order, max uses, expiry date |
| Customer Management | All users, search, spending stats, make admin |
| Loyalty Cards | Issue cards, manual stamps, Bronze/Silver/Gold, print |
| Settings | Restaurant info, hours, delivery fee, notifications, pause orders |

### 📲 QR Dine-In Ordering System
- Each table gets a unique QR code generated from admin panel
- Customer scans QR → table's menu opens instantly on their phone
- Customer orders directly — no waiter needed
- Order reaches kitchen & admin with table number in real-time
- Table status: ✅ Free / 🔴 Occupied
- Print branded QR cards (restaurant name + table number)
- Download QR as PNG — laminate & place on table permanently

### 🔔 Real-Time Notifications
- New order alerts with unread badge count
- Pending orders alert banner
- WhatsApp notifications: new order → admin, status change → customer

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js 18 + Vite |
| Styling | Tailwind CSS + Framer Motion |
| Database | Firebase Firestore (real-time) |
| Authentication | Firebase Auth (Email + Google) |
| Hosting | Firebase Hosting |
| PWA | Installable on mobile (manifest + service worker) |
| QR Codes | `qrcode` library |
| Receipt Print | `html2canvas` |

---

## 📁 Project Structure

```
kruncheez/
├── src/
│   ├── components/        # Reusable UI components
│   ├── pages/             # All route pages (Home, Menu, Admin, Dashboard...)
│   ├── context/           # React Context (Cart, Auth, etc.)
│   ├── firebase/          # Firebase config & service functions
│   ├── hooks/             # Custom React hooks
│   └── utils/             # Helper functions
├── printer-agent/         # Thermal receipt printer integration
├── scripts/               # Utility scripts
├── public/
│   └── manifest.json      # PWA manifest
├── index.html
├── tailwind.config.js
├── firebase.json
├── firestore.rules
└── vite.config.js
```

---

## 🚀 Run Locally

```bash
# 1. Clone the repo
git clone https://github.com/Hamza641-sys/kruncheez.git
cd kruncheez

# 2. Install dependencies
npm install

# 3. Setup environment
cp .env.example .env
# Add your Firebase config keys in .env

# 4. Start development server
npm run dev
```

---

## 🔐 Environment Variables

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

---

## ⚙️ Technical Highlights

- **PWA** — installable on Android/iOS like a native app
- **Real-time** — orders, notifications, kitchen screen update instantly (no page refresh)
- **Secure** — Firestore rules, admin-only protected routes, Firebase Auth
- **Free to run** — Firebase Hosting + Firestore free tier covers a small/medium restaurant completely
- **WhatsApp Integration** — automated notifications to admin & customers

---

## 👨‍💻 Developer

**Muhammad Hamza Nadeem** — Full Stack Developer
- 🌐 Live: [thekruncheez.com](https://thekruncheez.com)
- 📧 hamxan017@gmail.com
- 🔗 [LinkedIn](https://www.linkedin.com/in/muhammad-hamza-nadeem-fullstack/)
- 💻 [GitHub](https://github.com/Hamza641-sys)

---

> Built as a real client project for The KrunchEez Restaurant, Peshawar — fully delivered, deployed, and live.


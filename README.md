# fooddeliveryapp

Saffron & Flame — A modern, responsive online food ordering and e-commerce web application built with React, Vite, React Router, CSS3, and Supabase.

## Features

- **12 Pages:** Home, Menu (search, category filters, Pure Veg toggle, sorting, pagination), Food Categories, Food Details (gallery thumbnails, sizes, spice levels, add-ons, reviews), About Us, Contact Us, Login / Register / Password Reset, Shopping Cart (`localStorage` + Supabase sync), Checkout (validation & Cash on Delivery), Order Confirmation, My Orders, and User Profile.
- **Responsive Design:** Mobile-first header & overlay navigation drawer, 4-column desktop / 2-column mobile food grids, and warm cream-peach gradient design system.
- **Supabase Integration:** PostgreSQL schema (`supabase/schema.sql`), seed data (`supabase/seed.sql`), Row Level Security (RLS) policies, and server-validated `place_validated_order` RPC.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Optional — Configure Supabase:
   - Run `supabase/schema.sql` and `supabase/seed.sql` in your Supabase SQL Editor.
   - Copy `.env.example` to `.env` and add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Start development server:
   ```bash
   npm run dev
   ```
4. Run tests and production build:
   ```bash
   npx vitest run
   npm run build
   ```

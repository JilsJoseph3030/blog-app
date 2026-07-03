# Blog App 📝

A modern blog application built with **Next.js 14**, **React Query**, and **Tailwind CSS**.  
This project demonstrates server-side rendering (SSR), dynamic routing, and clean UI design with pixel‑perfect layouts.

---

## 🚀 Features
- Server-side rendered blog posts (SEO-friendly)
- Dynamic routes for individual post pages
- Category filtering (Tech, Design, Productivity, Career, etc.)
- Responsive UI with Tailwind CSS
- Data fetching with React Query + Axios
- MockAPI integration for blog data

---

## 📂 Project Structure
blog-app/
├── app/
│   ├── components/
│   │   ├── CategoryTabs.tsx
│   │   ├── Navbar.tsx
│   │   ├── PostDetail.tsx
│   │   ├── SearchBar.tsx
│   │   └── ThemeToggle.tsx
│   ├── posts/
│   │   ├── [id]/page.tsx       
│   │   └── create/page.tsx     
│   ├── globals.css             
│   ├── layout.tsx              
│   ├── page.tsx                
│   └── providers.tsx           
├── public/                    
├── .gitignore
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── ...


---

## ⚙️ Setup

Follow these steps to run the project locally:

# 1. Install dependencies
npm install

# 2. Start the local server
npm run dev

# 3. Compile optimized production bundles
npm run build

# 4. Preview the production build locally
npm run preview


npm run start → Run production server




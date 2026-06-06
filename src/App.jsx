import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// === LOGIKA IMPOR MENGGUNAKAN CONST ===
const MainLayout = (await import("./layouts/MainLayout.jsx")).default;
const Dashboard = (await import("./pages/main/Dashboard.jsx")).default;
const Products = (await import("./pages/main/Products.jsx")).default;
const ProductDetail = (await import("./pages/main/ProductDetail.jsx")).default;
const Customers = (await import("./pages/main/Customers.jsx")).default;
const Orders = (await import("./pages/main/Orders.jsx")).default;
const Inventory = (await import("./pages/main/Inventory.jsx")).default;
const Promotions = (await import("./pages/main/Promotions.jsx")).default;
const Settings = (await import("./pages/main/Settings.jsx")).default;
const NotFound = (await import("./pages/main/NotFound.jsx")).default;

// PERBAIKAN rute Analytics/Reports agar sesuai dengan Sidebar yang memanggil "/analytics"
const Analytics = (await import("./pages/main/Reports.jsx")).default; 

// Impor halaman Auth
const Login = (await import("./pages/auth/Login.jsx")).default;
const Register = (await import("./pages/auth/Register.jsx")).default;
const Forgot = (await import("./pages/auth/Forgot.jsx")).default;

export default function App() {
  return (
    <Routes>
      {/* 1. ROOT REDIRECT */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* 2. Jalur Bebas Akses (Auth) */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot" element={<Forgot />} />

      {/* 3. Jalur Aplikasi Utama (Terikat di dalam MainLayout) */}
      <Route element={<MainLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* PERBAIKAN: Mengubah /reports menjadi /analytics agar pas dengan Sidebar.jsx */}
        <Route path="/analytics" element={<Analytics />} /> 
        
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/promotions" element={<Promotions />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      {/* 4. Catch All */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
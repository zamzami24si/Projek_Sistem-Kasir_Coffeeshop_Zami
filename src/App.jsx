import React, { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// === LOGIKA IMPOR SUPER ADAPTIF (MENYEMBUHKAN EROR PRIMITIVE OBJECT) ===
// Fungsi pembantu untuk mendeteksi tipe ekspor secara aman
const safeLazy = (importFn, componentName) => {
  return lazy(() => 
    importFn().then(module => {
      if (module.default) {
        return module; // Jika ada export default, gunakan langsung
      }
      if (module[componentName]) {
        return { default: module[componentName] }; // Jika named export, bungkus jadi default
      }
      // Fallback cadangan jika nama komponen sedikit berbeda atau berformat object
      const fallbackKey = Object.keys(module).find(key => typeof module[key] === "function");
      if (fallbackKey) {
        return { default: module[fallbackKey] };
      }
      throw new Error(`Komponen ${componentName} tidak ditemukan ekspornya.`);
    })
  );
};

// Deklarasi Impor menggunakan Jaring Pengaman Otomatis
const MainLayout = safeLazy(() => import("./layouts/MainLayout.jsx"), "MainLayout");
const Dashboard = safeLazy(() => import("./pages/main/Dashboard.jsx"), "Dashboard");
const Products = safeLazy(() => import("./pages/main/Products.jsx"), "Products");
const ProductDetail = safeLazy(() => import("./pages/main/ProductDetail.jsx"), "ProductDetail");
const ProductNew = safeLazy(() => import("./pages/main/ProductNew.jsx"), "ProductNew");

const Orders = safeLazy(() => import("./pages/main/Orders.jsx"), "Orders");
const Inventory = safeLazy(() => import("./pages/main/Inventory.jsx"), "Inventory");
const Promotions = safeLazy(() => import("./pages/main/Promotions.jsx"), "Promotions");
const Settings = safeLazy(() => import("./pages/main/Settings.jsx"), "Settings");
const NotFound = safeLazy(() => import("./pages/main/NotFound.jsx"), "NotFound");
const InventoryDetail = safeLazy(() => import("./pages/main/InventoryDetail.jsx"), "InventoryDetail");
const InventoryNew = safeLazy(() => import("./pages/main/InventoryNew.jsx"), "InventoryNew");
const History = safeLazy(() => import("./pages/main/History.jsx"), "History");
const OrderManagement = safeLazy(() => import("./pages/main/OrderManagement.jsx"), "OrderManagement");
const UserManagement = safeLazy(() => import("./pages/main/UserManagement.jsx"), "UserManagement");


// Impor Halaman Auth
const Login = safeLazy(() => import("./pages/auth/Login.jsx"), "Login");
const Register = safeLazy(() => import("./pages/auth/Register.jsx"), "Register");
const Forgot = safeLazy(() => import("./pages/auth/Forgot.jsx"), "Forgot");

// Komponen Loading Cadangan
const PageLoader = () => (
  <div style={{ 
    display: "flex", 
    justifyContent: "center", 
    alignItems: "center", 
    height: "100vh", 
    fontFamily: "sans-serif",
    color: "#6F3414",
    backgroundColor: "#f7f2ee"
  }}>
    <h3>Memuat Halaman Coffee...</h3>
  </div>
);

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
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
          
          {/* Rute Manajemen Produk Menu */}
          <Route path="/products" element={<Products />} />
          <Route path="/products/new" element={<ProductNew />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          
          <Route path="/orders" element={<Orders />} />
          <Route path="/history" element={<History />} />
          <Route path="/ordermanagement" element={<OrderManagement />} />
          <Route path="/usermanagement" element={<UserManagement />} />
          
          {/* Rute Manajemen Inventaris Gudang */}
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/inventory/new" element={<InventoryNew />} />
          <Route path="/inventory/:id" element={<InventoryDetail />} />
          
          <Route path="/promotions" element={<Promotions />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        {/* 4. Catch All */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
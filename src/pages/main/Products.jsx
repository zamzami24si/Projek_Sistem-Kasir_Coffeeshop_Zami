import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiShoppingBag, FiStar, FiCheckCircle, FiXCircle } from "react-icons/fi";
import { supabase } from "../../lib/supabaseClient";

// ─── Status Badge Ketersediaan ───────────────────────────────────────────────
function AvailabilityBadge({ isAvailable }) {
  return (
    <span
      className="inline-flex items-center gap-1 text-xs font-black px-2.5 py-1 rounded-lg"
      style={
        isAvailable
          ? { background: "rgba(16,185,129,0.1)", color: "#047857" }
          : { background: "rgba(239,68,68,0.1)", color: "#dc2626" }
      }
    >
      {isAvailable ? (
        <><FiCheckCircle size={10} /> Tersedia</>
      ) : (
        <><FiXCircle size={10} /> Kosong</>
      )}
    </span>
  );
}

// ─── Product Card ─────────────────────────────────────────────────────────────
function ProductCard({ product, onToggleAvailability, onDelete, userRole, delay }) {
  const [hovered, setHovered] = useState(false);
  const [updating, setUpdating] = useState(false);

  const handleAction = async () => {
    setUpdating(true);
    // Mengubah status ketersediaan (is_available) di database cloud
    await onToggleAvailability(product.id, product.is_available);
    setTimeout(() => setUpdating(false), 500);
  };

  return (
    <div
      className="product-card relative rounded-3xl overflow-hidden flex flex-col"
      style={{
        animationDelay: `${delay}ms`,
        background: "white",
        boxShadow: hovered
          ? "0 24px 60px rgba(120,60,20,0.18), 0 4px 20px rgba(245,158,11,0.12)"
          : "0 4px 20px rgba(120,60,20,0.08)",
        transform: hovered ? "translateY(-6px) scale(1.01)" : "translateY(0) scale(1)",
        transition: "box-shadow 0.35s ease, transform 0.35s cubic-bezier(.34,1.4,.64,1)",
        border: "1px solid rgba(231,220,210,0.8)",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* ── Image (Sinkron dengan image_url) ───────────────────────────────── */}
      <div className="relative h-52 overflow-hidden">
        <img
          src={product.image_url || "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500"}
          alt={product.name}
          className="w-full h-full object-cover"
          style={{
            transform: hovered ? "scale(1.08)" : "scale(1)",
            transition: "transform 0.6s cubic-bezier(.34,1.1,.64,1)",
          }}
        />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(60,20,5,0.55) 0%, transparent 55%)" }} />

        <div className="absolute top-3 left-3">
          <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full" style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.3)", color: "white" }}>
            {product.category}
          </span>
        </div>

        <div className="absolute bottom-3 right-3">
          <span className="text-sm font-black px-3 py-1.5 rounded-xl" style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)", color: "white", boxShadow: "0 4px 14px rgba(245,158,11,0.5)" }}>
            Rp {product.price?.toLocaleString("id-ID")}
          </span>
        </div>

        <div className="absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center" style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.25)" }}>
          <FiStar size={12} className="text-amber-300" />
        </div>
      </div>

      {/* ── Body ───────────────────────────────────────────────── */}
      <div className="flex flex-col flex-1 p-5 gap-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-black text-lg leading-tight" style={{ color: "#3d1a08" }}>{product.name}</h3>
          <AvailabilityBadge isAvailable={product.is_available} />
        </div>

        {/* Deskripsi Singkat */}
        <p className="text-xs line-clamp-2 text-stone-500 mb-2" style={{ minHeight: "2rem" }}>
          {product.description || "Tidak ada deskripsi produk."}
        </p>

        {/* Tombol Interaksi Kasir/Staff */}
        <button
          onClick={handleAction}
          disabled={updating}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-black text-sm transition-all duration-200"
          style={
            product.is_available
              ? {
                  background: "linear-gradient(135deg,#f59e0b,#d97706)",
                  color: "white",
                  boxShadow: "0 4px 14px rgba(245,158,11,0.35)",
                }
              : { 
                  background: "#f5f0ea", 
                  color: "#a07050",
                }
          }
        >
          <FiShoppingBag size={14} />
          {updating 
            ? "Memproses..." 
            : userRole === "user" 
              ? (product.is_available ? "Pesan Sekarang" : "Menu Kosong")
              : (product.is_available ? "Set Habis (Arsip Kasir)" : "Aktifkan di Kasir")
          }
        </button>

        {/* Aksi Manajemen: Hanya untuk Admin & Super Admin */}
        {userRole !== "user" && (
          <div className="grid grid-cols-4 gap-2 mt-2">
            <Link 
              to={`/products/${product.id}`}
              className="col-span-3 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition-all duration-150" 
              style={{ background: "#faf7f4", border: "1px solid #e8dfd6", color: "#6b4226" }} 
              onMouseEnter={(e) => { e.currentTarget.style.background = "#f0e8e0"; }} 
              onMouseLeave={(e) => { e.currentTarget.style.background = "#faf7f4"; }}
            >
              <FiEdit2 size={12} /> Edit Detail
            </Link>
            <button 
              onClick={() => onDelete(product.id)} 
              className="flex items-center justify-center rounded-xl transition-all duration-150" 
              style={{ background: "#fff5f5", border: "1px solid #fecaca", color: "#ef4444" }} 
              onMouseEnter={(e) => { e.currentTarget.style.background = "#fee2e2"; }} 
              onMouseLeave={(e) => { e.currentTarget.style.background = "#fff5f5"; }}
            >
              <FiTrash2 size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState("user");
  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  useEffect(() => {
    const localUser = localStorage.getItem("user");
    if (localUser) {
      const parsed = JSON.parse(localUser);
      setUserRole(parsed.role || "user");
    }
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("products").select("*").order("name", { ascending: true });
      if (error) throw error;
      setProducts(data || []);
    } catch (err) {
      console.error("Gagal memuat produk dari Supabase:", err.message);
    } finally {
      setLoading(false);
    }
  };

  // Mengubah status ketersediaan menu berdasarkan kolom is_available database
  const handleToggleAvailability = async (id, currentStatus) => {
    try {
      const { error } = await supabase
        .from("products")
        .update({ is_available: !currentStatus })
        .eq("id", id);
      
      if (error) throw error;
      
      // Sinkronisasi state lokal UI
      setProducts(prev => prev.map(p => p.id === id ? { ...p, is_available: !currentStatus } : p));
    } catch (err) {
      alert("Gagal memperbarui ketersediaan produk: " + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus produk ini secara permanen?")) return;
    try {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw error;
      setProducts(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      alert("Gagal menghapus produk: " + err.message);
    }
  };

  const filtered = products.filter(p => {
    const matchSearch = p.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchTab = activeTab === "All" || p.category === activeTab;
    return matchSearch && matchTab;
  });

  const counts = {
    All: products.length,
    Coffee: products.filter(p => p.category === "Coffee").length,
    Bakery: products.filter(p => p.category === "Bakery").length,
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-[50vh] text-stone-500 font-bold">☕ Memuat menu etalase toko...</div>;
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght=700;900&display=swap');
        @keyframes pageIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes cardIn { from { opacity: 0; transform: translateY(28px) scale(0.97); } to { opacity: 1; transform: translateY(0) scale(1); } }
        .page-in { animation: pageIn 0.5s ease both; }
        .product-card { animation: cardIn 0.55s cubic-bezier(.34,1.1,.64,1) both; }
        .tab-active-pill { background: linear-gradient(135deg, #7c3510, #d97706) !important; color: white !important; box-shadow: 0 4px 14px rgba(124,53,16,0.35); }
        .add-btn-glow:hover { box-shadow: 0 8px 24px rgba(245,158,11,0.45); transform: translateY(-2px); }
        .add-btn-glow { transition: all 0.25s; }
        .search-glow:focus-within { box-shadow: 0 0 0 3px rgba(245,158,11,0.2); }
        .search-glow { transition: box-shadow 0.2s; border-radius: 14px; }
      `}</style>

      <div className="space-y-8 page-in">
        {/* ── Header ─────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1.5 h-8 rounded-full" style={{ background: "linear-gradient(to bottom,#f59e0b,#92400e)" }} />
              <h1 className="text-3xl font-black tracking-tight" style={{ fontFamily: "'Playfair Display', serif", color: "#3d1a08" }}>Our Products</h1>
            </div>
            <p className="text-sm pl-4" style={{ color: "#a07050" }}>{products.length} menu aktif terhubung ke database cloud</p>
          </div>

          {userRole !== "user" && (
            <Link 
              to="/products/new"
              className="add-btn-glow flex items-center gap-2 px-5 py-3 rounded-2xl font-black text-sm text-white" 
              style={{ background: "linear-gradient(135deg,#7c3510,#d97706)", boxShadow: "0 4px 16px rgba(124,53,16,0.3)" }}
            >
              <FiPlus size={16} /> Tambah Produk
            </Link>
          )}
        </div>

        {/* ── Controls ───────────────────────────────────────────── */}
        <div className="p-4 rounded-2xl flex flex-col sm:flex-row justify-between gap-4 items-center" style={{ background: "linear-gradient(135deg,#fffbf5,#fdf4e7)", border: "1px solid #f0e4d0", boxShadow: "0 2px 16px rgba(120,60,20,0.06)" }}>
          <div className="search-glow relative w-full sm:w-80">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2" size={14} style={{ color: searchFocused ? "#d97706" : "#b8a99a" }} />
            <input type="text" placeholder="Cari menu kopi atau pastry..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)} className="w-full pl-10 pr-4 py-2.5 text-sm font-medium outline-none rounded-xl" style={{ background: "white", border: "1px solid #e8dfd6", color: "#3d1a08" }} />
          </div>

          <div className="flex gap-2">
            {["All", "Coffee", "Bakery"].map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 ${activeTab === tab ? "tab-active-pill" : ""}`} style={activeTab !== tab ? { background: "white", color: "#7c5c40", border: "1.5px solid #e8dfd6" } : {}}>
                {tab}
                <span className="w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center" style={activeTab === tab ? { background: "rgba(255,255,255,0.25)", color: "white" } : { background: "#f0e8e0", color: "#a07050" }}>
                  {counts[tab] || 0}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Grid List ───────────────────────────────────────── */}
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-stone-400">
            <FiSearch size={36} className="mx-auto mb-3 opacity-30" />
            <p className="font-bold">Menu tidak ditemukan</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((product, i) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onToggleAvailability={handleToggleAvailability} 
                onDelete={handleDelete} 
                userRole={userRole} 
                delay={i * 70} 
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
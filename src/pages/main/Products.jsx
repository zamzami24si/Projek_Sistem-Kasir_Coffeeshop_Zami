import React, { useState, useEffect, useRef } from "react";
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiShoppingBag, FiStar, FiPackage } from "react-icons/fi";

// ─── Animated number hook ─────────────────────────────────────────────────────
function useCountUp(target, duration = 800, trigger = true) {
  const [val, setVal] = useState(target);
  const prev = useRef(target);
  useEffect(() => {
    if (!trigger || prev.current === target) { prev.current = target; return; }
    const from = prev.current;
    prev.current = target;
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(from + (target - from) * ease));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target]);
  return val;
}

// ─── Stock badge ──────────────────────────────────────────────────────────────
function StockBadge({ stock }) {
  const display = useCountUp(stock);
  const low = stock < 10;
  const out = stock === 0;
  return (
    <span
      className="inline-flex items-center gap-1 text-xs font-black px-2.5 py-1 rounded-lg"
      style={
        out
          ? { background: "rgba(239,68,68,0.1)", color: "#dc2626" }
          : low
          ? { background: "rgba(251,146,60,0.12)", color: "#c2410c" }
          : { background: "rgba(16,185,129,0.1)", color: "#047857" }
      }
    >
      <FiPackage size={10} />
      {out ? "Habis" : `${display} pcs`}
    </span>
  );
}

// ─── Product Card ─────────────────────────────────────────────────────────────
function ProductCard({ product, onSell, delay }) {
  const [hovered, setHovered] = useState(false);
  const [selling, setSelling] = useState(false);

  const handleSell = () => {
    if (product.stock === 0 || selling) return;
    setSelling(true);
    onSell(product.id);
    setTimeout(() => setSelling(false), 600);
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
      {/* ── Image ──────────────────────────────────────────────── */}
      <div className="relative h-52 overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover"
          style={{
            transform: hovered ? "scale(1.08)" : "scale(1)",
            transition: "transform 0.6s cubic-bezier(.34,1.1,.64,1)",
          }}
        />
        {/* Gradient overlay on image */}
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(to top, rgba(60,20,5,0.55) 0%, transparent 55%)",
          }}
        />

        {/* Category pill */}
        <div className="absolute top-3 left-3">
          <span
            className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full"
            style={{
              background: "rgba(255,255,255,0.15)",
              backdropFilter: "blur(8px)",
              border: "1px solid rgba(255,255,255,0.3)",
              color: "white",
              WebkitBackdropFilter: "blur(8px)",
            }}
          >
            {product.category}
          </span>
        </div>

        {/* Price badge floating on image */}
        <div className="absolute bottom-3 right-3">
          <span
            className="text-sm font-black px-3 py-1.5 rounded-xl"
            style={{
              background: "linear-gradient(135deg,#f59e0b,#d97706)",
              color: "white",
              boxShadow: "0 4px 14px rgba(245,158,11,0.5)",
            }}
          >
            Rp {product.price.toLocaleString("id-ID")}
          </span>
        </div>

        {/* Star icon */}
        <div className="absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center"
          style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.25)" }}>
          <FiStar size={12} className="text-amber-300" />
        </div>
      </div>

      {/* ── Body ───────────────────────────────────────────────── */}
      <div className="flex flex-col flex-1 p-5 gap-4">
        <div className="flex items-start justify-between gap-2">
          <h3
            className="font-black text-lg leading-tight"
            style={{ color: "#3d1a08" }}
          >
            {product.name}
          </h3>
          <StockBadge stock={product.stock} />
        </div>

        {/* Sell button */}
        <button
          onClick={handleSell}
          disabled={product.stock === 0}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-black text-sm transition-all duration-200"
          style={
            product.stock > 0
              ? {
                  background: selling
                    ? "linear-gradient(135deg,#065f46,#047857)"
                    : "linear-gradient(135deg,#f59e0b,#d97706)",
                  color: "white",
                  boxShadow: selling
                    ? "0 4px 14px rgba(5,150,105,0.4)"
                    : "0 4px 14px rgba(245,158,11,0.35)",
                  transform: selling ? "scale(0.97)" : "scale(1)",
                }
              : {
                  background: "#f5f0ea",
                  color: "#b8a99a",
                  cursor: "not-allowed",
                }
          }
        >
          <FiShoppingBag size={14} />
          {selling ? "Terjual! ✓" : product.stock > 0 ? "Jual 1 Unit" : "Stok Habis"}
        </button>

        {/* Edit / Delete */}
        <div className="grid grid-cols-4 gap-2 mt-auto">
          <button
            className="col-span-3 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition-all duration-150"
            style={{
              background: "#faf7f4",
              border: "1px solid #e8dfd6",
              color: "#6b4226",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "#f0e8e0"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "#faf7f4"; }}
          >
            <FiEdit2 size={12} /> Edit Produk
          </button>
          <button
            className="flex items-center justify-center rounded-xl transition-all duration-150"
            style={{
              background: "#fff5f5",
              border: "1px solid #fecaca",
              color: "#ef4444",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "#fee2e2"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "#fff5f5"; }}
          >
            <FiTrash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Products() {
  const initialProducts = [
    { id: 1, name: "Cappuccino",    category: "Coffee", price: 45000, stock: 100,
      image: "https://images.unsplash.com/photo-1534778101976-62847782c213?w=500&auto=format&fit=crop&q=80" },
    { id: 2, name: "Croissant",     category: "Bakery", price: 35000, stock: 45,
      image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=500&auto=format&fit=crop&q=80" },
    { id: 3, name: "Artisan Bread", category: "Bakery", price: 60000, stock: 8,
      image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=80" },
    { id: 4, name: "Matcha Latte",  category: "Coffee", price: 42000, stock: 60,
      image: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=500&auto=format&fit=crop&q=80" },
    { id: 5, name: "Kopi Gula Aren",category: "Coffee", price: 38000, stock: 0,
      image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=500&auto=format&fit=crop&q=80" },
    { id: 6, name: "Pain au Chocolat", category: "Bakery", price: 40000, stock: 22,
      image: "https://images.unsplash.com/photo-1530610476181-d83430b64dcd?w=500&auto=format&fit=crop&q=80" },
  ];

  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem("bakery_products_v2");
      return saved ? JSON.parse(saved) : initialProducts;
    } catch { return initialProducts; }
  });

  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  useEffect(() => {
    localStorage.setItem("bakery_products_v2", JSON.stringify(products));
  }, [products]);

  const handleSell = (id) => {
    setProducts(prev => prev.map(p =>
      p.id === id && p.stock > 0 ? { ...p, stock: p.stock - 1 } : p
    ));
  };

  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchTab = activeTab === "All" || p.category === activeTab;
    return matchSearch && matchTab;
  });

  const counts = {
    All: products.length,
    Coffee: products.filter(p => p.category === "Coffee").length,
    Bakery: products.filter(p => p.category === "Bakery").length,
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&display=swap');

        @keyframes pageIn {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes cardIn {
          from { opacity: 0; transform: translateY(28px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes shimmer {
          0%   { background-position: -400px 0; }
          100% { background-position: 400px 0; }
        }
        @keyframes tabSlide {
          from { opacity: 0; transform: translateX(-6px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        .page-in  { animation: pageIn 0.5s ease both; }
        .product-card { animation: cardIn 0.55s cubic-bezier(.34,1.1,.64,1) both; }

        .tab-active-pill {
          background: linear-gradient(135deg, #7c3510, #d97706) !important;
          color: white !important;
          box-shadow: 0 4px 14px rgba(124,53,16,0.35);
        }
        .add-btn-glow:hover {
          box-shadow: 0 8px 24px rgba(245,158,11,0.45);
          transform: translateY(-2px);
        }
        .add-btn-glow {
          transition: box-shadow 0.25s, transform 0.25s;
        }
        .search-glow:focus-within {
          box-shadow: 0 0 0 3px rgba(245,158,11,0.2);
        }
        .search-glow { transition: box-shadow 0.2s; border-radius: 14px; }
      `}</style>

      <div className="space-y-8 page-in">

        {/* ── Header ─────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1.5 h-8 rounded-full" style={{ background: "linear-gradient(to bottom,#f59e0b,#92400e)" }} />
              <h1 className="text-3xl font-black tracking-tight" style={{ fontFamily: "'Playfair Display', serif", color: "#3d1a08" }}>
                Our Products
              </h1>
            </div>
            <p className="text-sm pl-4" style={{ color: "#a07050" }}>
              {products.length} produk tersedia · Kelola stok dan harga dengan mudah
            </p>
          </div>

          <button
            className="add-btn-glow flex items-center gap-2 px-5 py-3 rounded-2xl font-black text-sm text-white"
            style={{ background: "linear-gradient(135deg,#7c3510,#d97706)", boxShadow: "0 4px 16px rgba(124,53,16,0.3)" }}
          >
            <FiPlus size={16} />
            Tambah Produk
          </button>
        </div>

        {/* ── Controls ───────────────────────────────────────────── */}
        <div
          className="p-4 rounded-2xl flex flex-col sm:flex-row justify-between gap-4 items-center"
          style={{
            background: "linear-gradient(135deg,#fffbf5,#fdf4e7)",
            border: "1px solid #f0e4d0",
            boxShadow: "0 2px 16px rgba(120,60,20,0.06)",
          }}
        >
          {/* Search */}
          <div className="search-glow relative w-full sm:w-80">
            <FiSearch
              className="absolute left-4 top-1/2 -translate-y-1/2"
              size={14}
              style={{ color: searchFocused ? "#d97706" : "#b8a99a", transition: "color 0.2s" }}
            />
            <input
              type="text"
              placeholder="Cari produk..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              className="w-full pl-10 pr-4 py-2.5 text-sm font-medium outline-none rounded-xl transition-all"
              style={{
                background: "white",
                border: searchFocused ? "1.5px solid #f59e0b" : "1.5px solid #e8dfd6",
                color: "#3d1a08",
              }}
            />
          </div>

          {/* Tab filters */}
          <div className="flex gap-2">
            {["All", "Coffee", "Bakery"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-xl text-xs font-black transition-all duration-200 flex items-center gap-1.5 ${
                  activeTab === tab ? "tab-active-pill" : ""
                }`}
                style={
                  activeTab !== tab
                    ? { background: "white", color: "#7c5c40", border: "1.5px solid #e8dfd6" }
                    : {}
                }
              >
                {tab}
                <span
                  className="w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center"
                  style={
                    activeTab === tab
                      ? { background: "rgba(255,255,255,0.25)", color: "white" }
                      : { background: "#f0e8e0", color: "#a07050" }
                  }
                >
                  {counts[tab]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Summary stats strip ────────────────────────────────── */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Produk",    value: products.length,                                 suffix: " item",  color: "#7c3510" },
            { label: "Total Stok",      value: products.reduce((a, p) => a + p.stock, 0),       suffix: " pcs",   color: "#d97706" },
            { label: "Stok Habis",      value: products.filter(p => p.stock === 0).length,      suffix: " produk",color: "#dc2626" },
          ].map(({ label, value, suffix, color }, i) => (
            <div
              key={i}
              className="rounded-2xl p-4 text-center"
              style={{
                background: "white",
                border: "1px solid #f0e4d0",
                boxShadow: "0 2px 12px rgba(120,60,20,0.06)",
              }}
            >
              <p className="text-2xl font-black" style={{ color }}>{value}{suffix}</p>
              <p className="text-xs mt-0.5" style={{ color: "#b8a99a" }}>{label}</p>
            </div>
          ))}
        </div>

        {/* ── Product Grid ───────────────────────────────────────── */}
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-stone-400">
            <FiSearch size={36} className="mx-auto mb-3 opacity-30" />
            <p className="font-bold">Produk tidak ditemukan</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((product, i) => (
              <ProductCard
                key={product.id}
                product={product}
                onSell={handleSell}
                delay={i * 70}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
import React, { useState, useEffect } from "react";
import {
  FiSearch, FiShoppingCart, FiUser, FiUserCheck, FiSmartphone,
  FiPlus, FiMinus, FiTrash2, FiCheckCircle, FiClock, FiZap
} from "react-icons/fi";

// ─── Menu Item Card ───────────────────────────────────────────────────────────
function MenuCard({ menu, onAdd, addedId, delay }) {
  const justAdded = addedId === menu.id;
  return (
    <div
      onClick={() => onAdd(menu)}
      className="menu-card relative rounded-2xl overflow-hidden cursor-pointer flex flex-col"
      style={{
        animationDelay: `${delay}ms`,
        border: justAdded ? "1.5px solid #f59e0b" : "1.5px solid #f0e4d0",
        boxShadow: justAdded
          ? "0 0 0 3px rgba(245,158,11,0.2), 0 8px 24px rgba(120,60,20,0.12)"
          : "0 2px 10px rgba(120,60,20,0.06)",
        transition: "box-shadow 0.25s, border-color 0.25s, transform 0.2s",
        background: "white",
      }}
    >
      <div className="relative h-28 overflow-hidden">
        <img
          src={menu.image}
          alt={menu.name}
          className="menu-img w-full h-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(to top, rgba(60,20,5,0.45) 0%, transparent 60%)" }}
        />
        <div
          className="absolute bottom-2 left-2 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full"
          style={{
            background: "rgba(255,255,255,0.18)",
            backdropFilter: "blur(6px)",
            border: "1px solid rgba(255,255,255,0.3)",
            color: "white",
          }}
        >
          {menu.category}
        </div>
      </div>
      <div className="p-3 flex-1 flex flex-col justify-between">
        <p className="font-black text-sm" style={{ color: "#3d1a08" }}>{menu.name}</p>
        <div className="flex items-center justify-between mt-2">
          <p className="text-xs font-black" style={{ color: "#d97706" }}>
            Rp {menu.price.toLocaleString("id-ID")}
          </p>
          <div
            className="w-6 h-6 rounded-lg flex items-center justify-center"
            style={{
              background: justAdded
                ? "linear-gradient(135deg,#059669,#047857)"
                : "linear-gradient(135deg,#f59e0b,#d97706)",
              boxShadow: "0 2px 8px rgba(245,158,11,0.3)",
              transition: "background 0.2s",
            }}
          >
            {justAdded
              ? <FiCheckCircle size={12} className="text-white" />
              : <FiPlus size={12} className="text-white" />
            }
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Cart Item ────────────────────────────────────────────────────────────────
function CartItem({ item, onUpdate }) {
  return (
    <div
      className="cart-item flex items-center gap-3 p-3 rounded-xl"
      style={{ background: "#faf7f4", border: "1px solid #f0e4d0" }}
    >
      <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-black truncate" style={{ color: "#3d1a08" }}>{item.name}</p>
        <p className="text-[10px] font-bold" style={{ color: "#d97706" }}>
          Rp {(item.price * item.qty).toLocaleString("id-ID")}
        </p>
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <button
          onClick={() => onUpdate(item.id, -1)}
          className="w-6 h-6 rounded-lg flex items-center justify-center transition-all"
          style={{ background: "#f0e8e0", color: "#7c3510" }}
        >
          <FiMinus size={10} />
        </button>
        <span className="w-5 text-center font-black text-xs" style={{ color: "#3d1a08" }}>{item.qty}</span>
        <button
          onClick={() => onUpdate(item.id, 1)}
          className="w-6 h-6 rounded-lg flex items-center justify-center transition-all"
          style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)", color: "white" }}
        >
          <FiPlus size={10} />
        </button>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Orders() {
  const customerDatabase = [
    { id: "CUST001", name: "Sarah Johnson",  phone: "081234567890", segment: "VIP",          favProduct: "Cappuccino"  },
    { id: "CUST002", name: "Mike Davis",     phone: "089876543210", segment: "Weekend Only", favProduct: "Artisan Bread" },
    { id: "CUST003", name: "Emma Wilson",    phone: "085544332211", segment: "Churn Risk",   favProduct: "Cappuccino"  },
  ];

  const menuItems = [
    { id: "M1", name: "Cappuccino",     price: 35000, category: "Coffee", image: "https://images.unsplash.com/photo-1534778101976-62847782c213?w=300" },
    { id: "M2", name: "Artisan Bread",  price: 45000, category: "Bakery", image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=300" },
    { id: "M3", name: "Croissant",      price: 28000, category: "Bakery", image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=300" },
    { id: "M4", name: "Matcha Latte",   price: 42000, category: "Coffee", image: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=300" },
    { id: "M5", name: "Kopi Gula Aren", price: 38000, category: "Coffee", image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=300" },
    { id: "M6", name: "Pain au Choc",   price: 40000, category: "Bakery", image: "https://images.unsplash.com/photo-1530610476181-d83430b64dcd?w=300" },
  ];

  const recipeBinder = {
    "M1": [{ ingredient: "Coffee Beans", qty: 15, unit: "gr" }, { ingredient: "Milk Premium", qty: 150, unit: "ml" }],
    "M2": [{ ingredient: "Flour T65", qty: 250, unit: "gr" }],
    "M3": [{ ingredient: "Flour T65", qty: 100, unit: "gr" }, { ingredient: "Butter Premium", qty: 30, unit: "gr" }],
    "M4": [{ ingredient: "Matcha Powder", qty: 8, unit: "gr" }, { ingredient: "Milk Premium", qty: 180, unit: "ml" }],
    "M5": [{ ingredient: "Coffee Beans", qty: 18, unit: "gr" }, { ingredient: "Gula Aren", qty: 30, unit: "ml" }],
    "M6": [{ ingredient: "Flour T65", qty: 110, unit: "gr" }, { ingredient: "Dark Chocolate", qty: 25, unit: "gr" }],
  };

  const [cart, setCart] = useState([]);
  const [searchPhone, setSearchPhone] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [addedId, setAddedId] = useState(null);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [activeMenuTab, setActiveMenuTab] = useState("All");
  const [searchFocused, setSearchFocused] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("coffee_orders_v2");
    if (saved) setRecentOrders(JSON.parse(saved));
  }, []);

  const handleSearchCustomer = () => {
    const found = customerDatabase.find(c => c.phone === searchPhone || c.id === searchPhone);
    setSelectedCustomer(found || { id: "GUEST", name: "Walk-in Customer", phone: "-", segment: "Regular", favProduct: "-" });
  };

  const addToCart = (item) => {
    setAddedId(item.id);
    setTimeout(() => setAddedId(null), 700);
    setCart(prev => {
      const ex = prev.find(i => i.id === item.id);
      if (ex) return prev.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const updateCartQty = (id, amount) => {
    setCart(prev => prev
      .map(i => i.id === id ? { ...i, qty: i.qty + amount } : i)
      .filter(i => i.qty > 0)
    );
  };

  const totalPrice = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  const handleCheckout = () => {
    if (cart.length === 0 || !selectedCustomer) return;
    const newOrder = {
      id: `#ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      customer: selectedCustomer.name,
      items: cart.map(i => `${i.qty}x ${i.name}`).join(", "),
      total: `Rp ${totalPrice.toLocaleString("id-ID")}`,
      datetime: new Date().toLocaleString("id-ID"),
      status: "Preparing",
    };
    const updated = [newOrder, ...recentOrders];
    setRecentOrders(updated);
    localStorage.setItem("coffee_orders_v2", JSON.stringify(updated));
    setCart([]);
    setSelectedCustomer(null);
    setSearchPhone("");
    setCheckoutSuccess(true);
    setTimeout(() => setCheckoutSuccess(false), 3000);
  };

  const segmentColor = (seg) => {
    if (seg === "VIP") return { bg: "linear-gradient(135deg,#f59e0b,#d97706)", color: "white" };
    if (seg === "Churn Risk") return { bg: "linear-gradient(135deg,#ef4444,#dc2626)", color: "white" };
    return { bg: "linear-gradient(135deg,#6366f1,#4f46e5)", color: "white" };
  };

  const filteredMenu = activeMenuTab === "All" ? menuItems : menuItems.filter(m => m.category === activeMenuTab);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&display=swap');

        @keyframes pageIn {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes menuCardIn {
          from { opacity: 0; transform: scale(0.93) translateY(12px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes cartItemIn {
          from { opacity: 0; transform: translateX(10px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes successPop {
          0%   { opacity: 0; transform: scale(0.8) translateY(10px); }
          60%  { transform: scale(1.04) translateY(-2px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes pulseGlow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(245,158,11,0.4); }
          50%       { box-shadow: 0 0 0 8px rgba(245,158,11,0); }
        }
        @keyframes tickerSlide {
          from { opacity: 0; transform: translateY(-6px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .page-in   { animation: pageIn 0.5s ease both; }
        .menu-card { animation: menuCardIn 0.45s cubic-bezier(.34,1.1,.64,1) both; }
        .menu-card:hover { transform: translateY(-3px) scale(1.02); }
        .menu-img  { transition: transform 0.5s cubic-bezier(.34,1.1,.64,1); }
        .menu-card:hover .menu-img { transform: scale(1.08); }
        .cart-item { animation: cartItemIn 0.3s ease both; }
        .success-toast { animation: successPop 0.5s cubic-bezier(.34,1.4,.64,1) both; }
        .checkout-btn-glow { animation: pulseGlow 2s ease-in-out infinite; }
        .order-row { animation: tickerSlide 0.35s ease both; }

        .panel {
          background: white;
          border: 1px solid #f0e4d0;
          border-radius: 20px;
          box-shadow: 0 4px 20px rgba(120,60,20,0.07);
        }
        .panel-header {
          padding: 16px 20px 12px;
          border-bottom: 1px solid #f5ede4;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .panel-title {
          font-size: 11px;
          font-weight: 900;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #7c5c40;
        }
      `}</style>

      <div className="space-y-6 page-in">

        {/* ── Header ─────────────────────────────────────────────── */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <div className="w-1.5 h-8 rounded-full" style={{ background: "linear-gradient(to bottom,#f59e0b,#92400e)" }} />
              <h1 className="text-3xl font-black tracking-tight" style={{ fontFamily: "'Playfair Display', serif", color: "#3d1a08" }}>
                Smart POS Kasir
              </h1>
            </div>
            <p className="text-sm pl-4" style={{ color: "#a07050" }}>Kasir · CRM · Gudang · Terpadu dalam satu layar</p>
          </div>
          <div
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black"
            style={{ background: "linear-gradient(135deg,#ecfdf5,#d1fae5)", color: "#047857", border: "1px solid #a7f3d0" }}
          >
            <FiZap size={12} /> Shift Aktif
          </div>
        </div>

        {/* ── Success Toast ───────────────────────────────────────── */}
        {checkoutSuccess && (
          <div
            className="success-toast flex items-center gap-3 px-5 py-4 rounded-2xl"
            style={{
              background: "linear-gradient(135deg,#ecfdf5,#d1fae5)",
              border: "1.5px solid #6ee7b7",
              boxShadow: "0 8px 28px rgba(5,150,105,0.2)",
            }}
          >
            <FiCheckCircle className="text-emerald-600 flex-shrink-0" size={20} />
            <div>
              <p className="font-black text-emerald-800 text-sm">Transaksi Berhasil!</p>
              <p className="text-emerald-600 text-xs">Struk dikirim otomatis · Stok gudang diperbarui</p>
            </div>
          </div>
        )}

        {/* ── Main Grid ──────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* LEFT + CENTER ──────────────────────────────────────── */}
          <div className="lg:col-span-2 space-y-5">

            {/* Digital Menu Grid */}
            <div className="panel">
              <div className="panel-header justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }} />
                  <span className="panel-title">Digital Menu Grid</span>
                </div>
                <div className="flex gap-1.5">
                  {["All", "Coffee", "Bakery"].map(tab => (
                    <button
                      key={tab}
                      onClick={() => setActiveMenuTab(tab)}
                      className="px-3 py-1 rounded-lg text-[10px] font-black transition-all"
                      style={
                        activeMenuTab === tab
                          ? { background: "linear-gradient(135deg,#7c3510,#d97706)", color: "white", boxShadow: "0 2px 8px rgba(124,53,16,0.3)" }
                          : { background: "#f5ede4", color: "#7c5c40" }
                      }
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>
              <div className="p-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {filteredMenu.map((menu, i) => (
                  <MenuCard key={menu.id} menu={menu} onAdd={addToCart} addedId={addedId} delay={i * 60} />
                ))}
              </div>
            </div>

            {/* Live Orders Queue */}
            <div className="panel overflow-hidden">
              <div className="panel-header">
                <FiClock size={13} style={{ color: "#d97706" }} />
                <span className="panel-title">Live Orders Queue</span>
                {recentOrders.length > 0 && (
                  <span
                    className="ml-auto text-[10px] font-black px-2 py-0.5 rounded-full"
                    style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)", color: "white" }}
                  >
                    {recentOrders.length}
                  </span>
                )}
              </div>
              <div className="max-h-56 overflow-y-auto divide-y" style={{ borderColor: "#faf0e8" }}>
                {recentOrders.length === 0 ? (
                  <p className="text-center py-10 text-xs font-bold" style={{ color: "#c4a882" }}>
                    Belum ada transaksi di shift ini
                  </p>
                ) : (
                  recentOrders.map((o, i) => (
                    <div
                      key={o.id}
                      className="order-row flex items-center justify-between px-5 py-3.5 hover:bg-amber-50/40 transition-colors"
                      style={{ animationDelay: `${i * 40}ms` }}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black" style={{ color: "#3d1a08" }}>{o.customer}</span>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ background: "#f5ede4", color: "#7c5c40" }}>{o.id}</span>
                        </div>
                        <p className="text-[11px] mt-0.5" style={{ color: "#a07050" }}>{o.items}</p>
                        <p className="text-[10px] mt-0.5" style={{ color: "#c4a882" }}>{o.datetime}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-black" style={{ color: "#3d1a08" }}>{o.total}</p>
                        <span
                          className="text-[9px] font-black px-2 py-0.5 rounded-full mt-1 inline-block"
                          style={{ background: "linear-gradient(135deg,#fef3c7,#fde68a)", color: "#92400e", border: "1px solid #fcd34d" }}
                        >
                          {o.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN ──────────────────────────────────────── */}
          <div className="space-y-4">

            {/* Customer Quick-Search */}
            <div className="panel">
              <div className="panel-header">
                <FiUser size={13} style={{ color: "#d97706" }} />
                <span className="panel-title">Customer Search</span>
              </div>
              <div className="p-4 space-y-3">
                <div className="flex gap-2">
                  <div
                    className="relative flex-1"
                    style={{
                      borderRadius: 12,
                      boxShadow: searchFocused ? "0 0 0 3px rgba(245,158,11,0.2)" : "none",
                      transition: "box-shadow 0.2s",
                    }}
                  >
                    <FiSmartphone
                      className="absolute left-3 top-1/2 -translate-y-1/2"
                      size={12}
                      style={{ color: "#c4a882" }}
                    />
                    <input
                      type="text"
                      placeholder="No HP / Customer ID..."
                      value={searchPhone}
                      onChange={e => setSearchPhone(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && handleSearchCustomer()}
                      onFocus={() => setSearchFocused(true)}
                      onBlur={() => setSearchFocused(false)}
                      className="w-full pl-8 pr-3 py-2 text-xs font-medium outline-none rounded-xl"
                      style={{
                        background: "#faf7f4",
                        border: searchFocused ? "1.5px solid #f59e0b" : "1.5px solid #f0e4d0",
                        color: "#3d1a08",
                        transition: "border-color 0.2s",
                      }}
                    />
                  </div>
                  <button
                    onClick={handleSearchCustomer}
                    className="px-3 rounded-xl text-xs font-black text-white flex items-center gap-1"
                    style={{ background: "linear-gradient(135deg,#7c3510,#d97706)", boxShadow: "0 3px 10px rgba(124,53,16,0.3)" }}
                  >
                    <FiSearch size={11} /> Cari
                  </button>
                </div>

                {selectedCustomer && (
                  <div
                    className="p-3 rounded-xl space-y-2"
                    style={{ background: "linear-gradient(135deg,#fffbf2,#fdf4e0)", border: "1.5px solid #fde68a" }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black flex items-center gap-1.5" style={{ color: "#3d1a08" }}>
                        <FiUserCheck size={12} className="text-emerald-600" />
                        {selectedCustomer.name}
                      </span>
                      <span
                        className="text-[9px] font-black px-2 py-0.5 rounded-full"
                        style={segmentColor(selectedCustomer.segment)}
                      >
                        {selectedCustomer.segment}
                      </span>
                    </div>
                    <div className="space-y-1 text-[11px]" style={{ color: "#7c5c40" }}>
                      <p>ID: <span className="font-black" style={{ color: "#3d1a08" }}>{selectedCustomer.id}</span></p>
                      <p>Favorit: <span className="font-black" style={{ color: "#d97706" }}>{selectedCustomer.favProduct}</span></p>
                    </div>
                    <p className="text-[10px]" style={{ color: "#c4a882" }}>✓ Struk otomatis via WhatsApp</p>
                  </div>
                )}

                {/* Quick customer chips */}
                {!selectedCustomer && (
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "#c4a882" }}>Pelanggan Recent</p>
                    {customerDatabase.map(c => (
                      <button
                        key={c.id}
                        onClick={() => setSelectedCustomer(c)}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all hover:scale-[1.01]"
                        style={{ background: "#faf7f4", border: "1px solid #f0e4d0", color: "#7c5c40" }}
                      >
                        <span className="font-bold">{c.name}</span>
                        <span
                          className="text-[9px] font-black px-1.5 py-0.5 rounded-full"
                          style={segmentColor(c.segment)}
                        >
                          {c.segment}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Shopping Cart */}
            <div className="panel flex flex-col" style={{ minHeight: 300 }}>
              <div className="panel-header">
                <FiShoppingCart size={13} style={{ color: "#d97706" }} />
                <span className="panel-title">Cart</span>
                {cart.length > 0 && (
                  <span
                    className="ml-auto w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center"
                    style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)", color: "white" }}
                  >
                    {cart.reduce((s, i) => s + i.qty, 0)}
                  </span>
                )}
              </div>

              <div className="p-4 flex flex-col flex-1 gap-3">
                <div className="flex-1 space-y-2 overflow-y-auto max-h-48 pr-1">
                  {cart.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 gap-2">
                      <FiShoppingCart size={28} style={{ color: "#e8dfd6" }} />
                      <p className="text-xs font-bold" style={{ color: "#c4a882" }}>Keranjang kosong</p>
                    </div>
                  ) : (
                    cart.map(item => <CartItem key={item.id} item={item} onUpdate={updateCartQty} />)
                  )}
                </div>

                {/* Total + Checkout */}
                <div
                  className="pt-3 space-y-3"
                  style={{ borderTop: "1px dashed #f0e4d0" }}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold" style={{ color: "#a07050" }}>Total Pembayaran</span>
                    <span className="text-lg font-black" style={{ color: "#3d1a08" }}>
                      Rp {totalPrice.toLocaleString("id-ID")}
                    </span>
                  </div>
                  <button
                    onClick={handleCheckout}
                    disabled={cart.length === 0 || !selectedCustomer}
                    className={`checkout-btn-glow w-full py-3 rounded-xl font-black text-xs text-white flex items-center justify-center gap-2 transition-all duration-200`}
                    style={
                      cart.length > 0 && selectedCustomer
                        ? {
                            background: "linear-gradient(135deg,#059669,#047857)",
                            boxShadow: "0 6px 20px rgba(5,150,105,0.35)",
                            transform: "translateY(0)",
                          }
                        : {
                            background: "#e8dfd6",
                            color: "#b8a99a",
                            cursor: "not-allowed",
                            boxShadow: "none",
                          }
                    }
                  >
                    <FiCheckCircle size={14} />
                    PROSES BAYAR & POTONG GUDANG
                  </button>
                  {(!selectedCustomer || cart.length === 0) && (
                    <p className="text-center text-[10px] font-bold" style={{ color: "#c4a882" }}>
                      {!selectedCustomer ? "⚠ Pilih pelanggan terlebih dahulu" : "⚠ Tambahkan item ke keranjang"}
                    </p>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}
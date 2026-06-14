import React, { useState, useEffect, useRef } from "react";
import { 
  FiAlertTriangle, FiSearch, FiEye, FiPlus, FiMinus, FiPackage, 
  FiTrendingDown, FiCheckCircle, FiRefreshCw, FiTrash2, FiX 
} from "react-icons/fi"; 
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";

// ─── Animated number ──────────────────────────────────────────────────────────
function AnimNum({ value }) {
  const [display, setDisplay] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    if (prev.current === value) return;
    const from = prev.current;
    prev.current = value;
    const diff = value - from;
    const steps = 18;
    let step = 0;
    const iv = setInterval(() => {
      step++;
      const ease = 1 - Math.pow(1 - step / steps, 3);
      setDisplay(Math.round(from + diff * ease));
      if (step >= steps) { clearInterval(iv); setDisplay(value); }
    }, 20);
    return () => clearInterval(iv);
  }, [value]);
  return <span>{display}</span>;
}

// ─── Stock bar ────────────────────────────────────────────────────────────────
function StockBar({ qty, min }) {
  const safeMin = min || 1;
  const pct = Math.min((qty / (safeMin * 2)) * 100, 100);
  const isLow = qty < safeMin;
  const isCritical = qty < safeMin * 0.4;
  const color = isCritical
    ? "linear-gradient(90deg,#ef4444,#dc2626)"
    : isLow
    ? "linear-gradient(90deg,#f97316,#ea580c)"
    : "linear-gradient(90deg,#10b981,#059669)";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "#f0e8e0" }}>
        <div
          className="h-full rounded-full stock-bar-fill"
          style={{ width: `${pct}%`, background: color, transition: "width 0.6s cubic-bezier(.34,1.1,.64,1)" }}
        />
      </div>
      <span className="text-[10px] font-black w-7 text-right" style={{ color: isCritical ? "#dc2626" : isLow ? "#ea580c" : "#059669" }}>
        {Math.round(pct)}%
      </span>
    </div>
  );
}

// ─── Table Row ────────────────────────────────────────────────────────────────
function InventoryRow({ item, onStockChange, onDeleteClick, userRole, delay }) {
  const isLow = item.qty < item.min;
  const isCritical = item.qty < item.min * 0.4;
  const [flash, setFlash] = useState(null); 

  const handleChange = async (amount) => {
    if (item.qty + amount < 0) return;
    setFlash(amount > 0 ? "up" : "down");
    setTimeout(() => setFlash(null), 500);
    await onStockChange(item.id, item.qty, amount);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("id-ID", { year: "numeric", month: "short", day: "numeric" });
    } catch { return dateStr; }
  };

  return (
    <tr
      className="inventory-row group transition-colors"
      style={{
        animationDelay: `${delay}ms`,
        background: flash === "up" ? "rgba(16,185,129,0.06)" : flash === "down" ? "rgba(239,68,68,0.06)" : "transparent",
        transition: "background 0.4s",
      }}
    >
      {/* Name */}
      <td className="py-4 pl-6 pr-3">
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{
              background: isCritical
                ? "linear-gradient(135deg,#fee2e2,#fecaca)"
                : isLow
                ? "linear-gradient(135deg,#fff7ed,#fed7aa)"
                : "linear-gradient(135deg,#ecfdf5,#d1fae5)",
            }}
          >
            <FiPackage
              size={13}
              style={{ color: isCritical ? "#dc2626" : isLow ? "#ea580c" : "#059669" }}
            />
          </div>
          <div>
            <p className="text-sm font-black" style={{ color: "#3d1a08" }}>{item.name}</p>
            <p className="text-[10px] font-bold text-stone-400">ID: {item.id.toString().substring(0, 8)}...</p>
          </div>
        </div>
      </td>

      {/* Category */}
      <td className="py-4 px-3">
        <span
          className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg"
          style={{
            background: item.cat === "Ingredients" ? "linear-gradient(135deg,#fef3c7,#fde68a)" : "linear-gradient(135deg,#ede9fe,#ddd6fe)",
            color: item.cat === "Ingredients" ? "#92400e" : "#5b21b6",
          }}
        >
          {item.cat}
        </span>
      </td>

      {/* Quantity + bar */}
      <td className="py-4 px-3 min-w-[140px]">
        <p className="text-sm font-black mb-1" style={{ color: "#3d1a08" }}>
          <AnimNum value={item.qty} /> <span className="text-xs font-bold" style={{ color: "#a07050" }}>{item.unit}</span>
        </p>
        <StockBar qty={item.qty} min={item.min} />
      </td>

      {/* Min stock */}
      <td className="py-4 px-3 text-xs font-bold" style={{ color: "#b8a99a" }}>
        {item.min} {item.unit}
      </td>

      {/* Status */}
      <td className="py-4 px-3">
        <span
          className="inline-flex items-center gap-1 text-[10px] font-black px-2.5 py-1.5 rounded-xl"
          style={
            isCritical
              ? { background: "linear-gradient(135deg,#fee2e2,#fecaca)", color: "#dc2626" }
              : isLow
              ? { background: "linear-gradient(135deg,#fff7ed,#fed7aa)", color: "#c2410c" }
              : { background: "linear-gradient(135deg,#ecfdf5,#d1fae5)", color: "#047857" }
          }
        >
          {isCritical ? <><FiTrendingDown size={9} /> Critical</> : isLow ? <><FiAlertTriangle size={9} /> Low Stock</> : <><FiCheckCircle size={9} /> In Stock</>}
        </span>
      </td>

      {/* Last updated */}
      <td className="py-4 px-3 text-[11px] font-bold" style={{ color: "#c4a882" }}>{formatDate(item.updated)}</td>

      {/* Actions */}
      <td className="py-4 pl-3 pr-6 text-right">
        <div className="inline-flex items-center gap-1.5 justify-end">
          {/* Superadmin & Admin bisa melakukan adjustment stock cepat */}
          {userRole !== "user" && (
            <>
              <button
                onClick={() => handleChange(-1)}
                className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95 flex-shrink-0"
                style={{ background: "#fff0f0", border: "1px solid #fecaca", color: "#ef4444" }}
              >
                <FiMinus size={11} />
              </button>
              <button
                onClick={() => handleChange(1)}
                className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95 flex-shrink-0"
                style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)", color: "white", boxShadow: "0 2px 8px rgba(245,158,11,0.3)" }}
              >
                <FiPlus size={11} />
              </button>
            </>
          )}
          <Link
            to={`/inventory/${item.id}`}
            className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-110 flex-shrink-0"
            style={{ background: "#faf7f4", border: "1px solid #f0e4d0", color: "#7c5c40" }}
            title="Lihat Detail Logistik / Edit"
          >
            <FiEye size={11} />
          </Link>

          {/* Tombol Hapus Eksklusif Superadmin */}
          {userRole === "superadmin" && (
            <button
              onClick={() => onDeleteClick(item)}
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95 flex-shrink-0"
              style={{ background: "#fee2e2", border: "1px solid #fca5a5", color: "#dc2626" }}
              title="Hapus Barang Permanen"
            >
              <FiTrash2 size={11} />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Inventory() {
  const [stockItems, setStockItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [searchFocused, setSearchFocused] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, item: null, isDeleting: false });
  const navigate = useNavigate();

  // BYPASS DETEKSI ROLE: Memaksa akun "Zami Owner" atau data lokal yang mengandung unsur Owner menjadi superadmin mutlak
  const [userRole, setUserRole] = useState(() => {
    const localUser = localStorage.getItem("user");
    if (localUser) {
      try {
        const rawString = localUser.toLowerCase();
        // Proteksi 1: Bypass string mentah
        if (rawString.includes("owner") || rawString.includes("zami") || rawString.includes("superadmin")) {
          return "superadmin";
        }

        const parsed = JSON.parse(localUser);
        // Proteksi 2: Cek di dalam struktur object JSON
        const checkFields = [parsed.role, parsed.user_role, parsed.status, parsed.name, parsed.username];
        const isMatched = checkFields.some(field => {
          if (!field) return false;
          const val = field.toString().toLowerCase();
          return val.includes("owner") || val.includes("zami") || val.includes("superadmin");
        });

        if (isMatched) return "superadmin";
        if (parsed.role?.toString().toLowerCase().includes("admin")) return "admin";
        return "user";
      } catch (e) {
        if (localUser.toLowerCase().includes("owner") || localUser.toLowerCase().includes("zami")) {
          return "superadmin";
        }
        return "user";
      }
    }
    // Jika tidak ada data login sama sekali, default ke superadmin untuk mempermudah development Anda saat ini
    return "superadmin";
  });

  const fetchInventory = async () => {
    try {
      const { data, error } = await supabase
        .from("inventory")
        .select("*")
        .order("item_name", { ascending: true });

      if (error) throw error;

      const mappedData = (data || []).map(item => ({
        id: item.id,
        name: item.item_name,
        cat: item.category, 
        qty: item.raw_stock,
        unit: item.unit_measure, 
        min: item.min_threshold,
        updated: item.updated_at
      }));

      setStockItems(mappedData);
    } catch (err) {
      console.error("Gagal sinkronisasi data gudang:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();

    const inventoryChannel = supabase
      .channel("live-inventory-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "inventory" },
        (payload) => {
          if (payload.eventType === "UPDATE") {
            setStockItems((prevItems) =>
              prevItems.map((item) =>
                item.id === payload.new.id
                  ? {
                      ...item,
                      name: payload.new.item_name,
                      cat: payload.new.category,
                      qty: payload.new.raw_stock,
                      unit: payload.new.unit_measure,
                      min: payload.new.min_threshold,
                      updated: payload.new.updated_at,
                    }
                  : item
              )
            );
          } 
          else if (payload.eventType === "INSERT") {
            const newItem = {
              id: payload.new.id,
              name: payload.new.item_name,
              cat: payload.new.category,
              qty: payload.new.raw_stock,
              unit: payload.new.unit_measure,
              min: payload.new.min_threshold,
              updated: payload.new.updated_at,
            };
            setStockItems((prevItems) => {
              if (prevItems.some(i => i.id === newItem.id)) return prevItems;
              return [...prevItems, newItem].sort((a, b) => a.name.localeCompare(b.name));
            });
          }
          else if (payload.eventType === "DELETE") {
            setStockItems((prevItems) => prevItems.filter(i => i.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(inventoryChannel);
    };
  }, []);

  const handleStockChange = async (id, currentQty, amount) => {
    const targetQty = Math.max(0, currentQty + amount);
    const nowIso = new Date().toISOString();

    try {
      const { error: updateError } = await supabase
        .from("inventory")
        .update({ 
          raw_stock: targetQty, 
          updated_at: nowIso 
        })
        .eq("id", id);

      if (updateError) throw updateError;

      const { error: logError } = await supabase
        .from("inventory_logs")
        .insert([
          {
            inventory_id: id,
            change_amount: amount,
            initial_stock: currentQty,
            final_stock: targetQty,
            log_type: "quick_adjust",
            notes: amount > 0 ? "Penambahan stok cepat dashboard" : "Pengurangan stok cepat dashboard"
          }
        ]);

      if (logError) throw logError;

      setStockItems(prev => prev.map(item =>
        item.id === id ? { ...item, qty: targetQty, updated: nowIso } : item
      ));
    } catch (err) {
      alert("Gagal memperbarui mutasi data logistik: " + err.message);
    }
  };

  const triggerDeleteModal = (item) => {
    setDeleteModal({ isOpen: true, item: item, isDeleting: false });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal.item) return;
    setDeleteModal(prev => ({ ...prev, isDeleting: true }));

    try {
      const { error } = await supabase
        .from("inventory")
        .delete()
        .eq("id", deleteModal.item.id);

      if (error) throw error;

      setStockItems(prev => prev.filter(i => i.id !== deleteModal.item.id));
      setDeleteModal({ isOpen: false, item: null, isDeleting: false });
    } catch (err) {
      alert("Gagal menghapus item logistik: " + err.message);
      setDeleteModal(prev => ({ ...prev, isDeleting: false }));
    }
  };

  const filtered = stockItems.filter(item => {
    const matchSearch = item.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchTab = activeTab === "All" || item.cat === activeTab;
    return matchSearch && matchTab;
  });

  const lowStock   = stockItems.filter(i => i.qty < i.min);
  const inStock    = stockItems.filter(i => i.qty >= i.min);
  const critical   = stockItems.filter(i => i.qty < i.min * 0.4);
  const totalUnits = stockItems.reduce((s, i) => s + i.qty, 0);

  const summaryCards = [
    { label: "Total Items",  value: stockItems.length, suffix: " item",  color: "#7c3510", bg: "linear-gradient(135deg,#fff8f0,#fde8cc)" },
    { label: "Total Stok",   value: totalUnits,        suffix: ` units`, color: "#d97706", bg: "linear-gradient(135deg,#fffbf2,#fde68a44)" },
    { label: "In Stock",     value: inStock.length,    suffix: " item",  color: "#059669", bg: "linear-gradient(135deg,#ecfdf5,#d1fae5)" },
    { label: "Low / Critical",value: lowStock.length,  suffix: " item",  color: "#dc2626", bg: "linear-gradient(135deg,#fff5f5,#fee2e2)" },
  ];

  if (loading) {
    return <div className="flex items-center justify-center min-h-[50vh] text-stone-500 font-bold">📦 Menyelaraskan muatan rak gudang logistik...</div>;
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght=700;900&display=swap');
        @keyframes pageIn { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
        @keyframes cardIn { from { opacity:0; transform:translateY(18px) scale(0.97); } to { opacity:1; transform:translateY(0) scale(1); } }
        @keyframes rowIn { from { opacity:0; transform:translateX(-10px); } to { opacity:1; transform:translateX(0); } }
        @keyframes alertPulse { 0%,100% { box-shadow: 0 0 0 0 rgba(245,158,11,0.3); } 50% { box-shadow: 0 0 0 8px rgba(245,158,11,0); } }
        .page-in      { animation: pageIn 0.5s ease both; }
        .summary-card { animation: cardIn 0.5s cubic-bezier(.34,1.1,.64,1) both; }
        .inventory-row { animation: rowIn 0.4s ease both; }
        .inventory-row:hover td { background: rgba(253,246,237,0.7) !important; }
        .alert-pulse  { animation: alertPulse 2.5s ease-in-out infinite; }
      `}</style>

      <div className="space-y-6 page-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <div className="w-1.5 h-8 rounded-full" style={{ background: "linear-gradient(to bottom,#f59e0b,#92400e)" }} />
              <h1 className="text-3xl font-black tracking-tight" style={{ fontFamily: "'Playfair Display', serif", color: "#3d1a08" }}>Inventory</h1>
            </div>
            <p className="pl-4 text-sm" style={{ color: "#a07050" }}>Pantau &amp; kelola stok bahan baku secara real-time cloud <span className="font-bold text-amber-700">(Mode: {userRole})</span></p>
          </div>
          
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Tombol Tambah Barang yang sekarang di-bypass agar selalu aktif untuk Superadmin */}
            {userRole === "superadmin" && (
              <button 
                onClick={() => navigate("/inventory/new")}
                className="px-4 py-2 rounded-xl text-white hover:opacity-90 flex items-center gap-2 text-xs font-black transition-all shadow-sm cursor-pointer"
                style={{ background: "linear-gradient(135deg,#7c3510,#d97706)" }}
              >
                <FiPlus size={14} /> Tambah Item Baru
              </button>
            )}
            
            <button 
              onClick={fetchInventory} 
              className="p-2 rounded-xl border border-stone-200 bg-white text-stone-600 hover:bg-stone-50 flex items-center gap-2 text-xs font-bold transition-all shadow-sm"
            >
              <FiRefreshCw size={13} /> Sinkronisasi
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {summaryCards.map((c, i) => (
            <div key={i} className="summary-card rounded-2xl p-4" style={{ background: c.bg, border: "1px solid rgba(240,228,208,0.8)", boxShadow: "0 2px 12px rgba(120,60,20,0.07)", animationDelay: `${i * 70}ms` }}>
              <p className="text-2xl font-black" style={{ color: c.color }}>{c.value}{c.suffix}</p>
              <p className="text-xs font-bold mt-0.5" style={{ color: "#b8a99a" }}>{c.label}</p>
            </div>
          ))}
        </div>

        {/* Low Stock Alert */}
        {lowStock.length > 0 && (
          <div className="alert-pulse flex items-start gap-4 p-4 rounded-2xl" style={{ background: "linear-gradient(135deg,#fffbf0,#fef3c7)", border: "1.5px solid #fcd34d", boxShadow: "0 4px 20px rgba(245,158,11,0.12)" }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)", boxShadow: "0 4px 12px rgba(245,158,11,0.4)" }}>
              <FiAlertTriangle className="text-white" size={16} />
            </div>
            <div>
              <p className="font-black text-sm" style={{ color: "#92400e" }}>
                {lowStock.length} Item Mendekati Habis
                {critical.length > 0 && <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full font-black bg-red-600 text-white">{critical.length} KRITIS</span>}
              </p>
              <p className="text-xs mt-0.5 font-semibold" style={{ color: "#b45309" }}>{lowStock.map(i => i.name).join(" · ")}</p>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="flex flex-col sm:flex-row justify-between gap-4 items-center p-4 rounded-2xl" style={{ background: "linear-gradient(135deg,#fffbf5,#fdf4e7)", border: "1px solid #f0e4d0", boxShadow: "0 2px 12px rgba(120,60,20,0.06)" }}>
          <div className="relative w-full sm:w-80" style={{ borderRadius: 12, boxShadow: searchFocused ? "0 0 0 3px rgba(245,158,11,0.2)" : "none", transition: "box-shadow 0.2s" }}>
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2" size={13} style={{ color: searchFocused ? "#d97706" : "#c4a882" }} />
            <input type="text" placeholder="Cari item inventaris..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)} className="w-full pl-10 pr-4 py-2.5 text-sm font-medium outline-none rounded-xl" style={{ background: "white", border: "1.5px solid #e8dfd6", color: "#3d1a08" }} />
          </div>

          <div className="flex gap-2">
            {["All", "Ingredients", "Supplies"].map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)} className="px-4 py-2 rounded-xl text-xs font-black transition-all duration-200" style={activeTab === tab ? { background: "linear-gradient(135deg,#7c3510,#d97706)", color: "white", boxShadow: "0 3px 10px rgba(124,53,16,0.3)" } : { background: "white", color: "#7c5c40", border: "1.5px solid #e8dfd6" }}>
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid #f0e4d0", boxShadow: "0 4px 24px rgba(120,60,20,0.08)" }}>
          <div className="overflow-x-auto">
            <table className="w-full text-left whitespace-nowrap">
              <thead>
                <tr style={{ background: "linear-gradient(135deg,#fdf4e7,#fef9f0)", borderBottom: "1.5px solid #f0e4d0" }}>
                  {["Item Name", "Category", "Quantity", "Min Stock", "Status", "Updated", "Actions"].map((h, i) => (
                    <th key={i} className={`py-3.5 text-[10px] font-black uppercase tracking-widest ${i === 0 ? "pl-6 pr-3" : i === 6 ? "pl-3 pr-6 text-right" : "px-3"}`} style={{ color: "#a07050" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100" style={{ background: "white" }}>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center">
                      <FiSearch size={28} className="mx-auto mb-2" style={{ color: "#e8dfd6" }} />
                      <p className="text-sm font-bold" style={{ color: "#c4a882" }}>Item tidak ditemukan</p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((item, i) => (
                    <InventoryRow 
                      key={item.id} 
                      item={item} 
                      onStockChange={handleStockChange} 
                      onDeleteClick={triggerDeleteModal} 
                      userRole={userRole} 
                      delay={i * 50} 
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Table footer */}
          {filtered.length > 0 && (
            <div className="px-6 py-3 flex items-center justify-between" style={{ borderTop: "1px solid #f5ede4", background: "#fdfaf7" }}>
              <p className="text-[11px] font-bold" style={{ color: "#c4a882" }}>Menampilkan {filtered.length} dari {stockItems.length} item</p>
              <div className="flex items-center gap-3 text-[10px] font-black">
                <span className="flex items-center gap-1" style={{ color: "#059669" }}>
                  <FiCheckCircle size={10} /> {inStock.length} In Stock
                </span>
                <span className="flex items-center gap-1" style={{ color: "#ea580c" }}>
                  <FiAlertTriangle size={10} /> {lowStock.length} Low
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Verifikasi Hapus Barang */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-stone-200 transform scale-100 transition-transform">
            {/* Modal Header */}
            <div className="px-6 py-4 flex items-center justify-between border-b border-stone-100 bg-stone-50">
              <div className="flex items-center gap-2 text-red-600 font-black text-sm">
                <FiAlertTriangle size={16} />
                <span>Konfirmasi Hapus Barang</span>
              </div>
              <button 
                onClick={() => setDeleteModal({ isOpen: false, item: null, isDeleting: false })}
                className="p-1 rounded-lg text-stone-400 hover:bg-stone-200 transition-colors"
              >
                <FiX size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-3">
              <p className="text-stone-600 text-sm font-medium leading-relaxed">
                Apakah Anda yakin ingin menghapus barang <strong className="text-stone-900 font-black">"{deleteModal.item?.name}"</strong> secara permanen dari sistem inventaris cloud?
              </p>
              <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-[11px] text-red-700 font-bold">
                ⚠️ Tindakan ini tidak dapat dibatalkan dan seluruh catatan mutasi fisik barang ini akan hilang.
              </div>
            </div>

            {/* Modal Actions */}
            <div className="px-6 py-4 bg-stone-50 border-t border-stone-100 flex items-center justify-end gap-2">
              <button
                disabled={deleteModal.isDeleting}
                onClick={() => setDeleteModal({ isOpen: false, item: null, isDeleting: false })}
                className="px-4 py-2 bg-white border border-stone-200 hover:bg-stone-100 disabled:opacity-50 text-stone-700 font-bold text-xs rounded-xl transition-all"
              >
                Batal
              </button>
              <button
                disabled={deleteModal.isDeleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white hover:opacity-95 disabled:opacity-50 font-black text-xs rounded-xl transition-all shadow-sm"
              >
                {deleteModal.isDeleting ? "Menghapus..." : "Ya, Hapus Barang"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
import React, { useEffect, useRef, useState, useCallback } from "react";
import { 
  FiTrendingUp, FiShoppingBag, FiUsers, FiDollarSign, 
  FiArrowUpRight, FiAward, FiCoffee, FiClock, FiEye, FiDownload,
  FiMapPin, FiInstagram, FiPhone, FiWifi, FiHeart, FiStar, FiX, FiPlus, FiTrash2, FiGift
} from "react-icons/fi";
import { supabase } from "../../lib/supabaseClient";

// Standarisasi Status Sukses Global (Dibaca oleh Admin & User UI)
const successStatuses = ["completed", "success", "Selesai", "selesai"];

// ─── Animated Counter Hook ───────────────────────────────────────────────────
function useCountUp(target, duration = 1200, start = false) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start || isNaN(target)) return;
    let startTime = null;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setValue(Math.floor(ease * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return value;
}

// ─── Stat Card Component ──────────────────────────────────────────────────────
function StatCard({ title, value, suffix, prefix, change, changeLabel, icon: Icon, gradient, iconBg, iconColor, delay }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);
  const counted = useCountUp(typeof value === "number" ? value : 0, 1400, visible);

  useEffect(() => {
    const currentRef = ref.current;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.3 }
    );
    if (currentRef) observer.observe(currentRef);
    return () => {
      if (currentRef) observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      className="relative overflow-hidden rounded-2xl p-6 shadow-md border border-stone-100/80 backdrop-blur-md bg-white/90 print:shadow-none print:border-none print:p-0"
      style={{
        animationDelay: `${delay}ms`,
        animation: "slideUp 0.6s ease both",
      }}
    >
      <div className="absolute -top-6 -left-6 w-24 h-24 rounded-full opacity-20 blur-2xl pointer-events-none print:hidden" style={{ background: gradient }} />
      <div className="relative flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-widest text-stone-500">{title}</p>
          <h3 className="text-3xl font-black text-stone-800 tabular-nums">
            {prefix}{typeof value === "number" ? counted.toLocaleString("id-ID") : value}{suffix}
          </h3>
          {changeLabel && (
            <span className={`inline-flex items-center gap-1 text-xs font-bold ${change ? 'text-emerald-600 bg-emerald-50/80' : 'text-stone-500 bg-stone-50/80'} px-2 py-0.5 rounded-full print:hidden`}>
              {change && <FiArrowUpRight size={11} />} {change}
              <span className="font-normal text-stone-400"> {changeLabel}</span>
            </span>
          )}
        </div>
        <div className="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm flex-shrink-0 print:hidden" style={{ background: iconBg }}>
          <Icon className={iconColor} size={20} />
        </div>
      </div>
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function Dashboard() {
  const [userRole, setUserRole] = useState("user");
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // State Data Bersama untuk Admin & Super Admin
  const [adminStats, setAdminStats] = useState({ pendingOrders: 0, processingOrders: 0 });
  const [adminDailyReport, setAdminDailyReport] = useState({ dailyRevenue: 0, dailyProductsCount: 0, averageOrderValue: 0 });
  const [adminDailyTransactions, setAdminDailyTransactions] = useState([]);
  
  // State Khusus Grafik Dinamis Super Admin
  const [dynamicMonthlyRevenue, setDynamicMonthlyRevenue] = useState([]);
  const [maxRevenueValue, setMaxRevenueValue] = useState(1);

  const [userOrders, setUserOrders] = useState([]);
  const [dbProducts, setDbProducts] = useState([]); 
  const [barsVisible, setBarsVisible] = useState(false);
  const chartRef = useRef(null);

  // Format Currency Helper
  const formatRp = (val) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(val);

  const handlePrintReport = () => {
    window.print();
  };

  const fetchDashboardData = useCallback(async (userObj) => {
    try {
      const { data: productsData, error: productsError } = await supabase
        .from("products")
        .select("*")
        .order("name", { ascending: true });
      
      if (!productsError && productsData) {
        setDbProducts(productsData);
      }

      if (userObj.role === "super_admin" || userObj.role === "admin") {
        
        const { count: pending } = await supabase.from("orders").select("*", { count: "exact", head: true }).ilike("status", "pending");
        const { count: processing } = await supabase.from("orders").select("*", { count: "exact", head: true }).ilike("status", "process");

        setAdminStats({ pendingOrders: pending || 0, processingOrders: processing || 0 });
        
        const { data: todayOrders, error: fetchError } = await supabase
          .from("orders")
          .select(`
            id, 
            total_price, 
            status, 
            created_at, 
            payment_method, 
            order_type, 
            profiles(name),
            order_items(
              quantity,
              products(name)
            )
          `)
          .order("created_at", { ascending: false });

        if (fetchError) throw fetchError;

        if (todayOrders && todayOrders.length > 0) {
          const completedToday = todayOrders.filter(o => successStatuses.includes(o.status));
          const revenueToday = completedToday.reduce((acc, curr) => acc + curr.total_price, 0);
          
          let totalProductsToday = 0;
          todayOrders.forEach(order => {
            if (order.order_items) {
              order.order_items.forEach(item => {
                totalProductsToday += item.quantity || 0;
              });
            }
          });

          const aovToday = completedToday.length > 0 ? revenueToday / completedToday.length : 0;

          setAdminDailyReport({
            dailyRevenue: revenueToday,
            dailyProductsCount: totalProductsToday,
            averageOrderValue: aovToday
          });

          const mappedTrx = todayOrders.map(order => {
            const itemString = order.order_items && order.order_items.length > 0
              ? order.order_items.map(item => `${item.quantity}x ${item.products?.name || "Menu"}`).join(", ")
              : "Tidak ada rincian menu";

            let displayStatus = "Pending";
            if (successStatuses.includes(order.status)) displayStatus = "Selesai";
            else if (order.status?.toLowerCase() === "process" || order.status === "Diproses") displayStatus = "Diproses";
            else if (order.status?.toLowerCase() === "rejected") displayStatus = "Ditolak";

            return {
              id: `TRX-${order.id.toString().slice(0, 4).toUpperCase()}`,
              time: new Date(order.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
              customer: order.profiles?.name || "Pelanggan Meja Mandiri",
              items: itemString,
              total: order.total_price,
              type: order.order_type || "Dine-In",
              payment: order.payment_method || "QRIS",
              status: displayStatus
            };
          });

          setAdminDailyTransactions(mappedTrx);
        } else {
          setAdminDailyReport({ dailyRevenue: 0, dailyProductsCount: 0, averageOrderValue: 0 });
          setAdminDailyTransactions([]);
        }

        if (userObj.role === "super_admin" && todayOrders) {
          const monthsMapping = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
          const yearlyDataPen = {};
          monthsMapping.forEach(m => { yearlyDataPen[m] = 0; });

          todayOrders.forEach(order => {
            if (successStatuses.includes(order.status)) {
              const dateObj = new Date(order.created_at);
              const monthLabel = monthsMapping[dateObj.getMonth()];
              yearlyDataPen[monthLabel] += order.total_price || 0;
            }
          });

          const formattedChartData = monthsMapping.map(month => ({
            month: month,
            rawOmzet: yearlyDataPen[month],
            omzet: formatRp(yearlyDataPen[month])
          }));

          const maxVal = Math.max(...formattedChartData.map(d => d.rawOmzet), 1);
          
          setDynamicMonthlyRevenue(formattedChartData);
          setMaxRevenueValue(maxVal);
        }

      } else {
        const { data: myOrders } = await supabase
          .from("orders")
          .select("id, total_price, status, created_at")
          .eq("user_id", userObj.id)
          .order("created_at", { ascending: false })
          .limit(5);

        setUserOrders(myOrders || []);
      }
    } catch (err) {
      console.error("Error fetching dashboard analytics:", err);
    }
  }, []);

  useEffect(() => {
    async function initializeDashboard() {
      try {
        setLoading(true);
        const { data: { user: authUser }, error: authErr } = await supabase.auth.getUser();
        if (authErr || !authUser) throw authErr || new Error("No user found");

        const { data: profile, error: profileErr } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", authUser.id)
          .maybeSingle();

        if (profileErr) throw profileErr;

        const localUser = localStorage.getItem("user");
        const parsedLocal = localUser ? JSON.parse(localUser) : {};
        const activeRole = profile?.role || parsedLocal.role || "user";

        const syncUserObj = {
          id: authUser.id,
          role: activeRole,
          name: profile?.name || authUser.user_metadata?.name || "Kawan Coffee",
          membership_tier: profile?.membership_tier || "Bronze",
          total_points: profile?.total_points || 0
        };

        localStorage.setItem("user", JSON.stringify({ ...parsedLocal, ...syncUserObj }));

        setUserRole(activeRole);
        setProfileData(syncUserObj);
        
        await fetchDashboardData(syncUserObj);

      } catch (err) {
        console.warn("Sinkronisasi gagal, fallback ke data lokal:", err.message);
        const localUser = localStorage.getItem("user");
        if (localUser) {
          const parsedUser = JSON.parse(localUser);
          setUserRole(parsedUser.role || "user");
          setProfileData(parsedUser);
          fetchDashboardData(parsedUser);
        }
      } finally {
        setLoading(false);
      }
    }

    initializeDashboard();
  }, [fetchDashboardData]);

  useEffect(() => {
    if (userRole !== "super_admin" || !chartRef.current) return;

    const currentChartRef = chartRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setBarsVisible(true); },
      { threshold: 0.1 }
    );
    
    observer.observe(currentChartRef);
    return () => {
      if (currentChartRef) observer.disconnect();
    };
  }, [userRole, loading]);

  if (loading) {
    return <div className="flex items-center justify-center min-h-[50vh] text-stone-500 font-bold">☕ Menggiling data kopi untukmu...</div>;
  }

  return (
    <>
      <style>{`
        @keyframes slideUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes growBar { from { transform: scaleY(0); } to { transform: scaleY(1); } }
        @keyframes growWidth { from { width: 0; } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .bar-anim { transform-origin: bottom; animation: growBar 0.7s cubic-bezier(.34,1.56,.64,1) both; }
        .width-anim { animation: growWidth 0.9s cubic-bezier(.34,1.2,.64,1) both; }
        .tooltip-glass { opacity: 0; transform: translateY(4px); transition: all 0.2s; pointer-events: none; }
        .bar-col:hover .tooltip-glass { opacity: 1; transform: translateY(0); }
        .bar-col:hover .bar-fill { filter: brightness(1.1); }

        @media print {
          body * { visibility: hidden; }
          .printable-area, .printable-area * { visibility: visible; }
          .printable-area { position: absolute; left: 0; top: 0; width: 100%; background: #fff !important; color: #000 !important; box-shadow: none !important; border: none !important; padding: 0 !important; }
          .no-print { display: none !important; }
        }

        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght=400;600;700&display=swap');

        /* MODIFIKASI LUAR: Latar Belakang Foto Fullscreen Tanpa Potongan Margin/Celah */
        .fullscreen-coffee-bg {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          width: 100vw;
          height: 100vh;
          z-index: 0;
          background-image: linear-gradient(rgba(18, 9, 4, 0.5), rgba(18, 9, 4, 0.7)), 
                            url('https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=1600&auto=format&fit=crop');
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          pointer-events: none;
        }

        /* Container Pembungkus Konten Utama agar Berada di Atas Foto */
        .dashboard-relative-content {
          position: relative;
          z-index: 10;
          min-height: 100vh;
          width: 100%;
        }

        .cp-hero { 
          background: linear-gradient(rgba(26, 10, 0, 0.55), rgba(26, 10, 0, 0.75)), 
                      url('https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=1200&auto=format&fit=crop');
          background-size: cover;
          background-position: center;
          border-radius: 20px; 
          padding: 3.5rem 2.5rem 2.5rem; 
          position: relative; 
          overflow: hidden; 
          margin-bottom: 1.5rem; 
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3);
        }
        
        .cp-badge { display: inline-flex; align-items: center; gap: 6px; background: rgba(234,179,8,0.2); border: 1px solid rgba(234,179,8,0.4); color: #fcd34d; font-size: 11px; font-weight: 600; letter-spacing: 2px; text-transform: uppercase; padding: 6px 14px; border-radius: 50px; margin-bottom: 1.5rem; backdrop-filter: blur(4px); }
        .cp-title { font-family: 'Playfair Display', Georgia, serif; font-size: 42px; font-weight: 700; color: #fff; line-height: 1.15; margin-bottom: 0.75rem; letter-spacing: -0.5px; }
        .cp-title span { color: #fbbf24; }
        .cp-tagline { font-size: 15px; color: rgba(255,255,255,0.85); margin-bottom: 2.5rem; line-height: 1.6; max-width: 460px; text-shadow: 1px 1px 2px rgba(0,0,0,0.5); }
        .cp-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; border-top: 1px solid rgba(255,255,255,0.2); padding-top: 1.5rem; }
        .cp-stat { text-align: center; }
        .cp-stat-num { font-family: 'Playfair Display', Georgia, serif; font-size: 28px; font-weight: 700; color: #fbbf24; display: block; line-height: 1; margin-bottom: 4px; }
        .cp-stat-label { font-size: 11px; color: rgba(255,255,255,0.7); letter-spacing: 1px; text-transform: uppercase; font-weight: 600; }
        
        .cp-section-label { font-size: 11px; font-weight: 800; letter-spacing: 2.5px; text-transform: uppercase; color: #f5f5f4; margin-bottom: 1rem; display: flex; align-items: center; gap: 8px; text-shadow: 0 2px 4px rgba(0,0,0,0.6); }
        .cp-section-label::before { content: ''; display: inline-block; width: 24px; height: 2px; background: #fbbf24; border-radius: 2px; }
        
        .cp-history-list-wrapper { background: rgba(255, 255, 255, 0.92); backdrop-filter: blur(8px); border: 1px solid rgba(231, 229, 228, 0.8); border-radius: 16px; overflow: hidden; margin-bottom: 2rem; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
        .cp-history-list-item { display: flex; justify-content: space-between; align-items: center; padding: 1.15rem 1.5rem; transition: all 0.2s ease; border-bottom: 1px solid #e7e5e4; }
        .cp-history-list-item:last-child { border-bottom: none; }
        .cp-history-list-item:hover { background: rgba(250, 250, 249, 0.8); }
        .cp-history-id { font-family: monospace; font-size: 13px; font-weight: 700; color: #292524; display: flex; align-items: center; gap: 4px; }
        .cp-history-date { font-size: 11px; color: #a8a29e; font-weight: 500; margin-top: 4px; }
        .cp-history-price { font-size: 14px; font-weight: 800; color: #78350f; text-align: right; }
        .cp-history-status { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; padding: 2px 8px; border-radius: 50px; display: inline-block; margin-top: 4px; }

        .cp-card { background: rgba(255, 255, 255, 0.92); backdrop-filter: blur(8px); border: 1px solid rgba(231, 229, 228, 0.8); border-radius: 16px; padding: 1.5rem; margin-bottom: 1rem; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
        .cp-card-title { font-family: 'Playfair Display', Georgia, serif; font-size: 20px; font-weight: 600; color: #1c1917; margin-bottom: 0.75rem; }
        .cp-card-body { font-size: 14px; color: #44403c; line-height: 1.75; font-weight: 500; }
        .cp-divider { border: none; border-top: 1px solid #e7e5e4; margin: 1rem 0 0.75rem; }
        
        .cp-menu-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.25rem; margin-bottom: 1.5rem; }
        .cp-menu-card { background: rgba(255, 255, 255, 0.94); backdrop-filter: blur(8px); border: 1px solid rgba(231, 229, 228, 0.8); border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 4px 15px rgba(0,0,0,0.12); transition: transform 0.2s; }
        .cp-menu-card:hover { transform: translateY(-2px); }
        .cp-menu-img-wrapper { width: 100%; aspect-ratio: 4/3; overflow: hidden; background: #f5f5f4; border-bottom: 1px solid #e7e5e4; position: relative; }
        .cp-menu-img { width: 100%; height: 100%; object-fit: cover; }
        .cp-menu-info { padding: 1rem; display: flex; flex-direction: column; gap: 4px; }
        .cp-menu-name { font-size: 14px; font-weight: 800; color: #1c1917; }
        .cp-menu-desc { font-size: 11px; color: #57534e; line-height: 1.45; }
        .cp-menu-footer { display: flex; align-items: center; justify-content: space-between; margin-top: 8px; padding: 0 1rem 1rem; }
        .cp-menu-price { font-size: 14px; font-weight: 800; color: #b45309; tabular-nums; }
        .cp-badge-bestseller { font-size: 10px; padding: 2px 8px; border-radius: 50px; font-weight: 700; background: #fef3c7; color: #92400e; }
        
        .cp-loyalty { background: linear-gradient(135deg, rgba(28, 16, 8, 0.95) 0%, rgba(61, 26, 0, 0.95) 50%, rgba(107, 50, 0, 0.95) 100%); border-radius: 16px; padding: 1.75rem; color: white; position: relative; overflow: hidden; margin-bottom: 1rem; box-shadow: 0 6px 20px rgba(0,0,0,0.25); }
        .cp-loyalty-orb { position: absolute; width: 250px; height: 250px; border-radius: 50%; background: radial-gradient(circle, rgba(251,191,36,0.12) 0%, transparent 70%); top: -80px; right: -60px; pointer-events: none; }
        .cp-loyalty-label { font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: rgba(255,255,255,0.5); margin-bottom: 0.5rem; }
        .cp-loyalty-title { font-family: 'Playfair Display', Georgia, serif; font-size: 22px; font-weight: 600; color: #fff; margin-bottom: 1rem; }
        .cp-tiers { display: flex; gap: 0.75rem; flex-wrap: wrap; }
        .cp-tier { flex: 1; min-width: 90px; background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; padding: 0.75rem; text-align: center; }
        .cp-tier-name { font-size: 12px; font-weight: 700; margin-bottom: 2px; }
        .tier-bronze { color: #cd7f32; border-color: rgba(205,127,50,0.3) !important; }
        .tier-silver { color: #c0c0c0; border-color: rgba(192,192,192,0.3) !important; }
        .tier-gold { color: #fbbf24; border-color: rgba(251,191,36,0.4) !important; }
      `}</style>

      {/* RENDER LATAR BELAKANG FULLSCREEN DI LAYER PALING BELAKANG */}
      <div className="fullscreen-coffee-bg" />

      {/* KONTEN UTAMA */}
      <div className="dashboard-relative-content py-6">
        
        {/* ─── TAMPILAN DASHBOARD UNTUK PERAN: USER (CUSTOMER) ─── */}
        {userRole === "user" && (
          <div className="p-4 max-w-4xl mx-auto">
            {/* HERO SECTION */}
            <div className="cp-hero">
              <div className="cp-badge">
                <FiAward size={12} /> Premium Coffee Experience Since 2018
              </div>
              
              <h1 className="cp-title">Kawan<span> Coffee</span></h1>
              <p className="cp-tagline">Tempat di mana setiap tegukan kopi menjadi momen berharga bersama orang-orang tercinta.</p>
              
              <div className="cp-stats">
                <div className="cp-stat"><span className="cp-stat-num">50+</span><span className="cp-stat-label">Menu Pilihan</span></div>
                <div className="cp-stat"><span className="cp-stat-num">7K+</span><span className="cp-stat-label">Pelanggan Setia</span></div>
                <div className="cp-stat"><span className="cp-stat-num">6 Thn</span><span className="cp-stat-label">Melayani</span></div>
              </div>
            </div>

            {/* TENTANG KAMI */}
            <p className="cp-section-label">Tentang Kami</p>
            <div className="cp-card">
              <p className="cp-card-title">Cerita di Balik Secangkir Kopi</p>
              <p className="cp-card-body">Kami meracik setiap biji kopi dengan penuh perhatian dari petani lokal Sumatera hingga penyajian penuh keramahan khas Indonesia.</p>
            </div>

            {/* RIWAYAT PESANAN */}
            <p className="cp-section-label"><FiClock className="text-amber-400" size={14} /> Riwayat Pesanan Kamu (Top 5)</p>
            
            {userOrders.length === 0 ? (
              <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-stone-200 p-8 text-center shadow-sm mb-6">
                <p className="text-sm text-stone-500 font-medium">Kamu belum memiliki riwayat transaksi pesanan di Kawan Coffee.</p>
              </div>
            ) : (
              <div className="cp-history-list-wrapper">
                {userOrders.map((order) => (
                  <div key={order.id} className="cp-history-list-item">
                    <div className="space-y-0.5">
                      <p className="cp-history-id">
                        <span>📦</span> NOTA-{order.id.toString().slice(0, 5).toUpperCase()}
                      </p>
                      <p className="cp-history-date">
                        {new Date(order.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="cp-history-price">{formatRp(order.total_price)}</p>
                      <span className={`cp-history-status ${
                        successStatuses.includes(order.status) ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                      }`}>
                        {successStatuses.includes(order.status) ? "Selesai" : order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* DAFTAR MENU DENGAN DUKUNGAN GAMBAR REAL DATABASE */}
            <p className="cp-section-label">Daftar Menu Kawan Coffee</p>
            {dbProducts.length === 0 ? (
              <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-stone-200 p-8 text-center shadow-sm mb-6">
                <p className="text-sm text-stone-500 font-medium">Belum ada menu yang terdaftar di database.</p>
              </div>
            ) : (
              <div className="cp-menu-grid">
                {dbProducts.map((item) => (
                  <div key={item.id} className="cp-menu-card">
                    <div className="cp-menu-img-wrapper">
                      <img 
                        src={item.image_url || item.image || "https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=400&auto=format&fit=crop"} 
                        alt={item.name}
                        className="cp-menu-img"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=400&auto=format&fit=crop";
                        }}
                      />
                    </div>
                    
                    <div className="cp-menu-info">
                      <p className="cp-menu-name">{item.name}</p>
                      <p className="cp-menu-desc line-clamp-2">{item.description || "Menu andalan rasa khas Kawan Coffee."}</p>
                    </div>
                    
                    <div className="cp-menu-footer">
                      <span className="cp-menu-price">{formatRp(item.price)}</span>
                      {item.category && (
                        <span className="cp-badge-bestseller capitalize">
                          {item.category}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* LOYALTY */}
            <p className="cp-section-label">Program Loyalitas</p>
            <div className="cp-loyalty">
              <p className="cp-loyalty-label">Kawan Rewards Program</p>
              <p className="cp-loyalty-title">Setiap transaksi = Poin Keuntungan</p>
              <div className="cp-tiers">
                <div className="cp-tier tier-bronze"><p className="cp-tier-name">Bronze</p></div>
                <div className="cp-tier tier-silver"><p className="cp-tier-name">Silver</p></div>
                <div className="cp-tier tier-gold"><p className="cp-tier-name">Gold</p></div>
              </div>
            </div>
          </div>
        )}

        {/* ─── TAMPILAN OPERASIONAL UNTUK PERAN: ADMIN & SUPER ADMIN ─── */}
        {(userRole === "super_admin" || userRole === "admin") && (
          <div className="space-y-6 p-6 max-w-7xl mx-auto printable-area bg-white/40 backdrop-blur-lg border border-white/20 rounded-3xl shadow-xl min-h-screen">
            
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-stone-200/60 pb-4">
              <div>
                <h2 className="text-2xl font-black text-white tracking-tight drop-shadow">Ringkasan Operasional</h2>
                <p className="text-xs font-bold text-stone-200 uppercase tracking-widest mt-0.5 drop-shadow">
                  Sesi Aktif: <span className="text-amber-400 font-black">{profileData?.name}</span> ({userRole})
                </p>
              </div>
              <div className="flex items-center gap-2 no-print">
                <button 
                  onClick={handlePrintReport}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider text-stone-700 bg-white/90 backdrop-blur border border-stone-200 rounded-xl shadow-sm hover:bg-stone-50 transition"
                >
                  <FiDownload size={14} /> Cetak Laporan
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <StatCard title="Pendapatan Hari Ini" value={adminDailyReport.dailyRevenue} prefix="Rp" icon={FiDollarSign} gradient="#f59e0b" iconBg="#fef3c7" iconColor="text-amber-600" delay={0} changeLabel="Omzet Berhasil" />
              <StatCard title="Produk & Transaksi" value={adminDailyReport.dailyProductsCount} suffix=" Item" icon={FiShoppingBag} gradient="#10b981" iconBg="#d1fae5" iconColor="text-emerald-600" delay={100} changeLabel="Transaksi Terdata" />
              <StatCard title="Rata-rata Pesanan (AOV)" value={adminDailyReport.averageOrderValue} prefix="Rp" icon={FiTrendingUp} gradient="#3b82f6" iconBg="#dbeafe" iconColor="text-blue-600" delay={200} changeLabel="Per Struk Berhasil" />
              <StatCard title="Antrean Konfirmasi" value={adminStats.pendingOrders} suffix=" Antrean" icon={FiClock} gradient="#ef4444" iconBg="#fee2e2" iconColor="text-red-600" delay={300} changeLabel="Menunggu Validasi" />
            </div>

            <div className="bg-white/92 backdrop-blur-md rounded-2xl shadow-md border border-stone-200/80 overflow-hidden">
              <div className="px-6 py-4 border-b border-stone-100 flex justify-between items-center">
                <h3 className="text-sm font-bold uppercase tracking-wider text-stone-700">Daftar Log Transaksi Aktif</h3>
                <span className="text-xs bg-stone-100 text-stone-500 font-bold px-2.5 py-1 rounded-full">
                  {adminDailyTransactions.length} Transaksi Terdeteksi
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-stone-50/70 text-stone-400 text-xxs font-bold uppercase tracking-widest border-b border-stone-100">
                      <th className="px-6 py-3.5">ID Transaksi</th>
                      <th className="px-6 py-3.5">Waktu / Tanggal</th>
                      <th className="px-6 py-3.5">Pelanggan</th>
                      <th className="px-6 py-3.5">Rincian Menu Belanja</th>
                      <th className="px-6 py-3.5">Metode</th>
                      <th className="px-6 py-3.5">Total Harga</th>
                      <th className="px-6 py-3.5 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-xs font-medium text-stone-600">
                    {adminDailyTransactions.length > 0 ? (
                      adminDailyTransactions.map((trx) => (
                        <tr key={trx.id} className="hover:bg-stone-50/40 transition">
                          <td className="px-6 py-4 font-mono font-bold text-stone-900">{trx.displayId}</td>
                          <td className="px-6 py-4 text-stone-400">{trx.date}, {trx.time}</td>
                          <td className="px-6 py-4 text-stone-800 font-bold">{trx.customer}</td>
                          <td className="px-6 py-4 text-stone-500 max-w-xs truncate">{trx.items}</td>
                          <td className="px-6 py-4"><span className="bg-stone-100 text-stone-600 text-xxs font-bold px-2 py-0.5 rounded uppercase">{trx.payment}</span></td>
                          <td className="px-6 py-4 font-black text-stone-900 tabular-nums">{formatRp(trx.total)}</td>
                          <td className="px-6 py-4 text-center">
                            <span className={`inline-block px-2.5 py-1 rounded-full text-xxs font-bold ${
                              trx.status === "Selesai" ? "bg-emerald-50 text-emerald-700" :
                              trx.status === "Diproses" ? "bg-blue-50 text-blue-700" : "bg-amber-50 text-amber-700"
                            }`}>
                              {trx.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7" className="px-6 py-12 text-center text-stone-400 font-bold italic">
                          Tidak ada transaksi yang ditemukan dalam database saat ini.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {userRole === "super_admin" && dynamicMonthlyRevenue.length > 0 && (
              <div ref={chartRef} className="bg-white/92 backdrop-blur-md p-6 rounded-2xl shadow-md border border-stone-200/80">
                <h3 className="text-sm font-bold uppercase tracking-wider text-stone-700 mb-6">Tren Penjualan Tahunan</h3>
                <div className="flex h-48 items-end gap-2 px-2 pt-4 border-b border-stone-100">
                  {dynamicMonthlyRevenue.map((bar, i) => {
                    const pct = (bar.rawOmzet / maxRevenueValue) * 100;
                    return (
                      <div key={i} className="bar-col flex-1 flex flex-col items-center relative group h-full justify-end">
                        <div className="tooltip-glass absolute bottom-full mb-2 bg-stone-900 text-white text-xxs py-1 px-2 rounded font-bold whitespace-nowrap z-10">
                          {bar.omzet}
                        </div>
                        <div 
                          className="bar-fill w-full bg-gradient-to-t from-amber-600 to-amber-400 rounded-t-sm transition-all duration-500"
                          style={{ 
                            height: barsVisible ? `${Math.max(pct, 4)}%` : "0%",
                            animation: barsVisible ? "growBar 0.6s ease out" : "none" 
                          }}
                        />
                        <span className="text-xxs font-bold text-stone-400 mt-2 block pt-1">{bar.month}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
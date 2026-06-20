import React, { useEffect, useRef, useState, useCallback } from "react";
import { 
  FiTrendingUp, FiShoppingBag, FiUsers, FiDollarSign, 
  FiArrowUpRight, FiAward, FiCoffee, FiClock, FiEye, FiDownload,
  FiMapPin, FiInstagram, FiPhone, FiWifi, FiHeart, FiStar, FiX, FiPlus, FiTrash2, FiGift, FiCheckCircle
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
        /* Custom Animations for User Dashboard & Admin Dashboard */
        @keyframes slideUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeSlideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes growBar { from { transform: scaleY(0); } to { transform: scaleY(1); } }
        @keyframes growWidth { from { width: 0; } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        
        .animate-fade-slide-up { animation: fadeSlideUp 0.7s cubic-bezier(0.4, 0, 0.2, 1) forwards; }
        .delay-100 { animation-delay: 100ms; }
        .delay-200 { animation-delay: 200ms; }
        .delay-300 { animation-delay: 300ms; }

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

        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700;900&display=swap');
        .font-serif { font-family: 'Playfair Display', Georgia, serif; }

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
          background-image: linear-gradient(to bottom, rgba(18, 9, 4, 0.7), rgba(18, 9, 4, 0.85)), 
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
      `}</style>

      {/* RENDER LATAR BELAKANG FULLSCREEN DI LAYER PALING BELAKANG */}
      <div className="fullscreen-coffee-bg" />

      {/* KONTEN UTAMA */}
      <div className="dashboard-relative-content py-8">
        
        {/* ─── TAMPILAN DASHBOARD UNTUK PERAN: USER (CUSTOMER) ─── */}
        {userRole === "user" && (
          <div className="max-w-5xl mx-auto px-6 space-y-8">
            
            {/* 1. HERO SECTION (Personalized Greeting) */}
            <div className="relative overflow-hidden rounded-3xl bg-stone-900 shadow-2xl animate-fade-slide-up group border border-white/10">
              <img 
                src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=1200&auto=format&fit=crop" 
                className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-overlay group-hover:scale-105 transition-transform duration-[15s] ease-out" 
                alt="Coffee Background"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-stone-950/90 via-stone-950/60 to-transparent" />
              
              <div className="relative p-8 md:p-12 lg:p-14 flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div className="max-w-xl">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-amber-400 text-xs font-bold tracking-widest uppercase mb-6 shadow-sm">
                    <FiAward size={14} /> Kawan Loyalty {profileData?.membership_tier || "Bronze"}
                  </div>
                  <h1 className="text-4xl md:text-6xl font-black text-white mb-4 font-serif leading-tight drop-shadow-md">
                    Halo, <span className="text-amber-500">{profileData?.name?.split(" ")[0] || "Kawan"}</span>!
                  </h1>
                  <p className="text-stone-300 text-lg leading-relaxed font-medium">
                    Siap untuk secangkir kebahagiaan hari ini? Nikmati penawaran eksklusif dan kumpulkan poin di setiap transaksi Anda.
                  </p>
                </div>

                {/* Loyalty Points Card on Hero */}
                <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 flex flex-col items-center justify-center min-w-[200px] shadow-2xl">
                  <div className="w-14 h-14 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center text-white mb-3 shadow-lg shadow-amber-500/40">
                    <FiGift size={24} />
                  </div>
                  <p className="text-xs text-stone-300 font-bold uppercase tracking-widest mb-1">Total Poin</p>
                  <p className="text-4xl font-black text-white tabular-nums tracking-tight">
                    {profileData?.total_points || 0}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* 2. KIRI: DAFTAR MENU (2 Kolom di Desktop) */}
              <div className="lg:col-span-2 space-y-6 animate-fade-slide-up delay-100 opacity-0">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-black text-white drop-shadow-md flex items-center gap-2 font-serif">
                    <FiHeart className="text-amber-500" /> Rekomendasi Menu
                  </h2>
                </div>

                {dbProducts.length === 0 ? (
                  <div className="bg-white/10 backdrop-blur-md rounded-3xl border border-white/10 p-12 text-center shadow-lg">
                    <FiCoffee size={40} className="mx-auto text-stone-500 mb-4 opacity-50" />
                    <p className="text-stone-400 font-medium">Belum ada menu yang terdaftar di database.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {dbProducts.slice(0, 4).map((item) => (
                      <div key={item.id} className="group bg-white/90 backdrop-blur-xl rounded-3xl overflow-hidden border border-white/50 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 flex flex-col">
                        <div className="relative h-48 overflow-hidden bg-stone-100">
                          <img 
                            src={item.image_url || item.image || "https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=400&auto=format&fit=crop"} 
                            alt={item.name}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                            onError={(e) => { e.target.onerror = null; e.target.src = "https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=400&auto=format&fit=crop"; }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-stone-900/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                          {item.category && (
                            <span className="absolute top-4 left-4 bg-white/90 backdrop-blur text-stone-800 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full shadow-sm">
                              {item.category}
                            </span>
                          )}
                        </div>
                        <div className="p-6 flex flex-col flex-grow">
                          <h3 className="font-black text-lg text-stone-900 mb-1">{item.name}</h3>
                          <p className="text-stone-500 text-xs line-clamp-2 leading-relaxed mb-4 flex-grow">
                            {item.description || "Menu andalan rasa khas Kawan Coffee."}
                          </p>
                          <div className="flex items-center justify-between mt-auto pt-4 border-t border-stone-100">
                            <span className="font-black text-amber-600 text-lg tabular-nums">{formatRp(item.price)}</span>
                            <button className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-600 group-hover:bg-amber-500 group-hover:text-white transition-colors">
                              <FiPlus size={18} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. KANAN: RIWAYAT PESANAN */}
              <div className="space-y-6 animate-fade-slide-up delay-200 opacity-0">
                <h2 className="text-2xl font-black text-white drop-shadow-md flex items-center gap-2 font-serif">
                  <FiClock className="text-amber-500" /> Riwayat Terakhir
                </h2>
                
                <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-2 shadow-2xl overflow-hidden">
                  {userOrders.length === 0 ? (
                    <div className="p-8 text-center">
                      <FiShoppingBag size={32} className="mx-auto text-stone-400 mb-3 opacity-50" />
                      <p className="text-sm text-stone-300 font-medium">Belum ada transaksi.</p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {userOrders.map((order) => {
                        const isSuccess = successStatuses.includes(order.status);
                        return (
                          <div key={order.id} className="bg-white/90 backdrop-blur-md rounded-2xl p-4 flex items-center justify-between border border-white/50 hover:bg-white transition-colors cursor-pointer group">
                            <div className="flex items-center gap-4">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${isSuccess ? "bg-emerald-100 text-emerald-600" : "bg-amber-100 text-amber-600"}`}>
                                {isSuccess ? <FiCheckCircle size={18} /> : <FiClock size={18} />}
                              </div>
                              <div>
                                <p className="font-black text-stone-800 text-sm group-hover:text-amber-600 transition-colors">
                                  NOTA-{order.id.toString().slice(0, 5).toUpperCase()}
                                </p>
                                <p className="text-[10px] text-stone-500 font-semibold uppercase tracking-wider mt-0.5">
                                  {new Date(order.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-black text-stone-900 text-sm tabular-nums">{formatRp(order.total_price)}</p>
                              <span className={`inline-block mt-1 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${isSuccess ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}>
                                {isSuccess ? "Selesai" : order.status}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Mini Info Card */}
                <div className="bg-gradient-to-br from-amber-500 to-amber-700 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
                  <FiStar className="absolute -right-4 -bottom-4 text-white/20 w-32 h-32" />
                  <div className="relative z-10">
                    <h3 className="font-black text-lg mb-1">Butuh Bantuan?</h3>
                    <p className="text-amber-100 text-xs leading-relaxed mb-4">Tim barista kami selalu siap membantu pesanan Anda.</p>
                    <button className="bg-white text-amber-700 font-bold text-xs px-5 py-2.5 rounded-xl hover:bg-amber-50 transition-colors shadow-sm">
                      Hubungi Outlet
                    </button>
                  </div>
                </div>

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
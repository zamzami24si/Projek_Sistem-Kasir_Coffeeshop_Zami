import React, { useState, useEffect } from "react";
import { 
  FiDollarSign, FiTrendingUp, FiCoffee, FiUsers, 
  FiAward, FiPieChart, FiRefreshCw, FiAlertTriangle, FiArrowLeft 
} from "react-icons/fi";
import { supabase } from "../../lib/supabaseClient";

export default function OwnerAnalytics() {
  const [loading, setLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false); // State proteksi Role
  
  const [metrics, setMetrics] = useState({
    totalRevenue: 0,
    totalTransactions: 0,
    avgTransaction: 0,
    cashCount: 0,
    qrisCount: 0,
    debitCount: 0
  });
  const [topProducts, setTopProducts] = useState([]);
  const [cashierPerformance, setCashierPerformance] = useState([]);

  useEffect(() => {
    checkOwnerAuthorization();
  }, []);

  // ─── VALIDASI ROLE GERBANG UTAMA ───
  const checkOwnerAuthorization = () => {
    const savedUser = localStorage.getItem("user");
    if (!savedUser) {
      window.location.href = "/login";
      return;
    }

    try {
      const parsedUser = JSON.parse(savedUser);
      // Memeriksa apakah role di profiles Supabase Anda bernilai 'owner'
      if (parsedUser && parsedUser.role?.toLowerCase() === "owner") {
        setIsAuthorized(true);
        calculateAnalytics(); // Jika lolos, baru jalankan penarikan omset
      } else {
        setIsAuthorized(false);
        setLoading(false);
      }
    } catch (e) {
      window.location.href = "/login";
    }
  };

  const calculateAnalytics = async () => {
    setLoading(true);
    try {
      const { data: orders, error } = await supabase
        .from("orders")
        .select("total_price, payment_method, cashier_name, items_summary, created_at");

      if (error) throw error;

      if (orders && orders.length > 0) {
        const totalRev = orders.reduce((sum, o) => sum + (o.total_price || 0), 0);
        const totalTx = orders.length;
        const avgTx = totalRev / totalTx;

        let cash = 0, qris = 0, debit = 0;
        const productMap = {};
        const cashierMap = {};

        orders.forEach(order => {
          const method = order.payment_method?.toLowerCase() || "cash";
          if (method === "cash") cash++;
          else if (method === "qris") qris++;
          else if (method === "debit") debit++;

          const cName = order.cashier_name || "Kasir";
          cashierMap[cName] = (cashierMap[cName] || 0) + (order.total_price || 0);

          if (order.items_summary) {
            const items = order.items_summary.split(", ");
            items.forEach(itemStr => {
              const match = itemStr.match(/^(\d+)x\s+(.+)$/);
              if (match) {
                const qty = parseInt(match[1], 10);
                const pName = match[2];
                productMap[pName] = (productMap[pName] || 0) + qty;
              }
            });
          }
        });

        const sortedProducts = Object.keys(productMap).map(name => ({
          name, qty: productMap[name]
        })).sort((a, b) => b.qty - a.qty).slice(0, 5);

        const sortedCashiers = Object.keys(cashierMap).map(name => ({
          name, total: cashierMap[name]
        })).sort((a, b) => b.total - a.total);

        setMetrics({
          totalRevenue: totalRev,
          totalTransactions: totalTx,
          avgTransaction: avgTx,
          cashCount: cash,
          qrisCount: qris,
          debitCount: debit
        });
        setTopProducts(sortedProducts);
        setCashierPerformance(sortedCashiers);
      }
    } catch (err) {
      console.error("Error computing analytics:", err.message);
    } finally {
      setLoading(false);
    }
  };

  // ─── TAMPILAN JIKA SEDANG LOADING ───
  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <FiRefreshCw className="animate-spin text-amber-800" size={30} />
        <p className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Memverifikasi Hak Akses Owner...</p>
      </div>
    );
  }

  // ─── TAMPILAN JIKA DI-BLOKIR (BUKAN OWNER) ───
  if (!isAuthorized) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto space-y-4">
        <div className="w-16 h-16 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center border border-red-200 shadow-sm animate-bounce">
          <FiAlertTriangle size={28} />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl font-black text-neutral-800">Akses Ditolak!</h2>
          <p className="text-xs text-neutral-500 leading-relaxed">
            Halaman ini dilindungi enkripsi internal dan hanya dapat diakses oleh akun dengan tingkatan <strong className="text-red-700 uppercase">Owner</strong>. Staf atau kasir dilarang melihat metrik omset.
          </p>
        </div>
        <button 
          onClick={() => window.location.href = "/orders"} 
          className="flex items-center gap-2 px-5 py-2.5 bg-neutral-900 text-white font-black text-xs rounded-xl shadow-lg hover:bg-neutral-800 transition-all"
        >
          <FiArrowLeft size={14} /> Kembali ke Layanan Kasir
        </button>
      </div>
    );
  }

  // ─── TAMPILAN UTAMA (HANYA UNTUK OWNER LUAR BISA) ───
  return (
    <div className="space-y-6 max-w-7xl mx-auto p-2">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&display=swap');
        .analytics-card { background: white; border: 1px solid #f0e4d0; border-radius: 24px; box-shadow: 0 4px 20px rgba(120,60,20,0.05); }
      `}</style>

      {/* HEADER BAR */}
      <div className="flex justify-between items-center">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <div className="w-1.5 h-8 rounded-full" style={{ background: "linear-gradient(to bottom, #d97706, #7c2d12)" }} />
            <h1 className="text-3xl font-black text-[#3d1a08]" style={{ fontFamily: "'Playfair Display', serif" }}>Owner Analytics</h1>
          </div>
          <p className="text-xs text-neutral-500 pl-4">Laporan performa finansial dan operasional real-time</p>
        </div>
        <button 
          onClick={calculateAnalytics}
          className="p-2.5 bg-amber-50 border border-amber-200 text-amber-900 hover:bg-amber-100 rounded-xl transition-all flex items-center gap-2 text-xs font-black"
        >
          <FiRefreshCw size={14} /> Refresh Data
        </button>
      </div>

      {/* GRID UTAMA - METRIKS INTINYA */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="analytics-card p-6 flex items-center gap-4 border-l-4 border-l-amber-600">
          <div className="p-4 bg-amber-50 rounded-2xl text-amber-700"><FiDollarSign size={24} /></div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-neutral-400">Total Omset Bruto</span>
            <h3 className="text-2xl font-black text-neutral-800 mt-0.5">Rp {metrics.totalRevenue.toLocaleString("id-ID")}</h3>
            <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5 mt-0.5"><FiTrendingUp /> Real-time Sync</span>
          </div>
        </div>

        <div className="analytics-card p-6 flex items-center gap-4 border-l-4 border-l-emerald-600">
          <div className="p-4 bg-emerald-50 rounded-2xl text-emerald-700"><FiUsers size={24} /></div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-neutral-400">Volume Transaksi</span>
            <h3 className="text-2xl font-black text-neutral-800 mt-0.5">{metrics.totalTransactions} Nota</h3>
            <span className="text-[10px] text-neutral-500 font-medium block mt-0.5">Pesanan masuk di kasir</span>
          </div>
        </div>

        <div className="analytics-card p-6 flex items-center gap-4 border-l-4 border-l-blue-600">
          <div className="p-4 bg-blue-50 rounded-2xl text-blue-700"><FiTrendingUp size={24} /></div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-neutral-400">Average Basket Size</span>
            <h3 className="text-2xl font-black text-neutral-800 mt-0.5">Rp {Math.round(metrics.avgTransaction).toLocaleString("id-ID")}</h3>
            <span className="text-[10px] text-neutral-500 font-medium block mt-0.5">Rata-rata pengeluaran per struk</span>
          </div>
        </div>
      </div>

      {/* DETAIL INSIGHTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="analytics-card p-5 lg:col-span-2 space-y-4">
          <div className="flex items-center gap-2 border-b pb-3 border-neutral-100">
            <FiCoffee className="text-amber-700" size={16} />
            <h4 className="text-xs font-black uppercase tracking-wider text-[#3d1a08]">5 Menu Terlaris (Top Selling Items)</h4>
          </div>
          <div className="divide-y divide-neutral-50">
            {topProducts.length === 0 ? (
              <p className="text-xs text-center text-neutral-400 py-6">Belum ada menu yang terjual hari ini.</p>
            ) : topProducts.map((item, index) => (
              <div key={index} className="flex justify-between items-center py-3">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-amber-800 text-white flex items-center justify-center text-xs font-black">{index + 1}</span>
                  <span className="text-xs font-bold text-neutral-800">{item.name}</span>
                </div>
                <span className="text-xs font-black text-amber-700 bg-amber-50 px-2.5 py-1 rounded-xl">{item.qty} Porsi Terjual</span>
              </div>
            ))}
          </div>
        </div>

        <div className="analytics-card p-5 space-y-4">
          <div className="flex items-center gap-2 border-b pb-3 border-neutral-100">
            <FiPieChart className="text-blue-700" size={16} />
            <h4 className="text-xs font-black uppercase tracking-wider text-[#3d1a08]">Preferensi Pembayaran</h4>
          </div>
          <div className="space-y-3 pt-1">
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold"><span>Uang Tunai (Cash)</span><span className="text-neutral-500">{metrics.cashCount}x</span></div>
              <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden"><div className="h-full bg-amber-600 rounded-full" style={{ width: `${(metrics.cashCount / (metrics.totalTransactions || 1)) * 100}%` }} /></div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold"><span>QRIS Digital</span><span className="text-neutral-500">{metrics.qrisCount}x</span></div>
              <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden"><div className="h-full bg-emerald-600 rounded-full" style={{ width: `${(metrics.qrisCount / (metrics.totalTransactions || 1)) * 100}%` }} /></div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold"><span>Kartu Debit</span><span className="text-neutral-500">{metrics.debitCount}x</span></div>
              <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden"><div className="h-full bg-blue-600 rounded-full" style={{ width: `${(metrics.debitCount / (metrics.totalTransactions || 1)) * 100}%` }} /></div>
            </div>
          </div>
        </div>
      </div>

      {/* SEKSI BAWAH: PERFORMA SETIAP STAF KASIR */}
      <div className="analytics-card p-5 space-y-4">
        <div className="flex items-center gap-2 border-b pb-3 border-neutral-100">
          <FiAward className="text-amber-600" size={16} />
          <h4 className="text-xs font-black uppercase tracking-wider text-[#3d1a08]">Omset Berdasarkan Staf (Cashier Revenue Share)</h4>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {cashierPerformance.length === 0 ? (
            <p className="text-xs text-neutral-400 col-span-full text-center py-4">Belum ada rekam data aktivitas kasir.</p>
          ) : cashierPerformance.map((cashier, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-neutral-50 border border-neutral-100 flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-black tracking-wider text-neutral-400">Staf Shift</span>
                <p className="text-sm font-black text-neutral-800 capitalize mt-0.5">{cashier.name}</p>
              </div>
              <div className="mt-3 pt-2 border-t border-neutral-200/60">
                <span className="text-[10px] text-neutral-400 block">Total Transaksi Masuk</span>
                <span className="text-xs font-black text-amber-900">Rp {cashier.total.toLocaleString("id-ID")}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
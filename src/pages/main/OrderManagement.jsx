import React, { useState, useEffect } from "react";
import { supabase } from "../../lib/supabaseClient";
import { FiClock, FiCheck, FiX, FiActivity, FiRefreshCw, FiCreditCard } from "react-icons/fi";

export default function OrderManagement() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // State baru untuk melacak tombol mana yang sedang loading proses async
  // Formatnya berupa object, contoh: { "order-id-123": true }
  const [actionLoading, setActionLoading] = useState({});

  // 1. Ambil data pesanan termasuk kolom user_id dan relasi products yang benar
  const fetchIncomingOrders = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("orders")
        .select(`
          id,
          user_id,
          total_price,
          status,
          order_type,
          payment_method,
          payment_status,
          customer_name,
          created_at,
          profiles(name),
          order_items(
            quantity,
            price_at_purchase,
            products(name)
          )
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (err) {
      console.error("Gagal mengambil data pesanan:", err.message);
    } finally {
      setLoading(false);
    }
  };

  // 2. Mengubah alur status pesanan (pending -> process -> completed / rejected)
  const handleUpdateStatus = async (orderId, newStatus) => {
    // Kunci tombol agar tidak bisa diklik lagi selama proses
    setActionLoading(prev => ({ ...prev, [orderId]: true }));
    
    try {
      const { error } = await supabase
        .from("orders")
        .update({ status: newStatus })
        .eq("id", orderId);

      if (error) throw error;
      
      setOrders(prevOrders =>
        prevOrders.map(order =>
          order.id === orderId ? { ...order, status: newStatus } : order
        )
      );
    } catch (err) {
      alert("Gagal memperbarui status: " + err.message);
    } finally {
      // Lepas kunci tombol setelah proses selesai
      setActionLoading(prev => ({ ...prev, [orderId]: false }));
    }
  };

  // 3. FITUR UTAMA: Konfirmasi Lunas Langsung Hitung & Update Poin ke Tabel Profiles
  const handleTogglePaymentStatus = async (orderId, currentPaymentStatus) => {
    const isCurrentlyPaid = currentPaymentStatus?.toLowerCase() === "paid" || currentPaymentStatus === "Lunas";
    const nextPaymentStatus = isCurrentlyPaid ? "unpaid" : "paid";
    
    const targetOrder = orders.find(o => o.id === orderId);
    if (!targetOrder) return;

    // Kunci tombol agar tidak bisa diklik dobel
    setActionLoading(prev => ({ ...prev, [orderId]: true }));

    try {
      // Step A: Update status pembayaran di tabel orders
      const { error: orderError } = await supabase
        .from("orders")
        .update({ payment_status: nextPaymentStatus })
        .eq("id", orderId);

      if (orderError) throw orderError;

      // Step B: Jika pesanan milik member (ada user_id) hitung poin otomatis (Kelipatan Rp 1.000)
      if (targetOrder.user_id && targetOrder.total_price >= 1000) {
        const kalkulasiPoin = Math.floor(targetOrder.total_price / 1000);

        // Ambil data poin member saat ini
        const { data: profileData, error: fetchError } = await supabase
          .from("profiles")
          .select("total_points")
          .eq("id", targetOrder.user_id)
          .single();

        if (fetchError) throw fetchError;

        const poinSekarang = profileData?.total_points || 0;
        
        // Tambahkan jika lunas, kurangkan kembali jika dibatalkan menjadi belum bayar
        const poinAkhir = nextPaymentStatus === "paid" 
          ? poinSekarang + kalkulasiPoin 
          : Math.max(0, poinSekarang - kalkulasiPoin);

        // Update total_points ke tabel profiles milik UUID user tersebut
        const { error: profileUpdateError } = await supabase
          .from("profiles")
          .update({ total_points: poinAkhir })
          .eq("id", targetOrder.user_id);

        if (profileUpdateError) throw profileUpdateError;
      }

      // Step C: Sinkronisasi state lokal UI
      setOrders(prevOrders =>
        prevOrders.map(order =>
          order.id === orderId ? { ...order, payment_status: nextPaymentStatus } : order
        )
      );

      alert(
        nextPaymentStatus === "paid"
          ? `Sukses! Transaksi diubah ke LUNAS.\nPoin belanja berhasil ditambahkan ke akun pelanggan.`
          : `Peringatan! Transaksi kembali ke BELUM BAYAR.\nPoin dari transaksi ini telah ditarik.`
      );

    } catch (err) {
      alert("Gagal memproses pembayaran & poin: " + err.message);
    } finally {
      // Lepas kunci tombol setelah proses selesai
      setActionLoading(prev => ({ ...prev, [orderId]: false }));
    }
  };

  useEffect(() => {
    fetchIncomingOrders();

    const orderSubscription = supabase
      .channel("admin-order-monitor")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => {
        fetchIncomingOrders();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(orderSubscription);
    };
  }, []);

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return <span className="px-2.5 py-1 text-[11px] font-black rounded-full bg-amber-100 text-amber-800 animate-pulse uppercase">Pending</span>;
      case "process":
        return <span className="px-2.5 py-1 text-[11px] font-black rounded-full bg-blue-100 text-blue-800 uppercase">Diproses</span>;
      case "completed":
        return <span className="px-2.5 py-1 text-[11px] font-black rounded-full bg-emerald-100 text-emerald-800 uppercase">Selesai</span>;
      case "rejected":
        return <span className="px-2.5 py-1 text-[11px] font-black rounded-full bg-rose-100 text-rose-800 uppercase">Ditolak</span>;
      default:
        return <span className="px-2.5 py-1 text-[11px] font-black rounded-full bg-stone-100 text-stone-800 uppercase">{status || "BARU"}</span>;
    }
  };

  const getPaymentStatusBadge = (payStatus) => {
    if (payStatus?.toLowerCase() === "paid" || payStatus === "Lunas") {
      return <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-50 text-emerald-700 border border-emerald-200">Lunas</span>;
    }
    return <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-rose-50 text-rose-600 border border-rose-200">Belum Bayar</span>;
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-stone-800 tracking-tight">Dapur & Antrean Pesanan</h1>
          <p className="text-xs text-stone-500">Kelola status pesanan masuk dan verifikasi pembayaran kasir secara real-time.</p>
        </div>
        <button 
          onClick={fetchIncomingOrders} 
          disabled={loading}
          className="p-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl transition-all disabled:opacity-50"
          title="Refresh Data"
        >
          <FiRefreshCw size={16} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {loading && orders.length === 0 ? (
        <div className="text-center py-12 text-stone-400 text-xs font-bold">Memuat antrean pesanan...</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-12 text-stone-400 text-xs border border-dashed rounded-2xl">Belum ada pesanan masuk dari pelanggan.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {orders.map((order) => {
            const isCardLoading = actionLoading[order.id]; // Cek apakah ID pesanan ini sedang loading

            return (
              <div 
                key={order.id} 
                className="bg-white border rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between transition-all"
                style={{ 
                  borderColor: order.status === "pending" ? "#f59e0b" : "#e2e8f0",
                  opacity: isCardLoading ? 0.7 : 1 // Beri efek agak transparan saat loading
                }}
              >
                {/* Kepala Card */}
                <div className="p-4 border-b bg-stone-50/50 flex justify-between items-start">
                  <div>
                    <span className="text-[10px] text-stone-400 font-bold block">ID PESANAN: #{order.id}</span>
                    <strong className="text-sm text-stone-800 block">
                      {order.profiles?.name || order.customer_name || "Pelanggan Tanpa Nama"}
                    </strong>
                    <span className="text-[10px] text-stone-500 block mt-0.5 uppercase font-medium">
                      {order.order_type?.replace("_", " ")} • {order.payment_method || "Tunai"}
                    </span>
                    <div className="mt-1.5">{getPaymentStatusBadge(order.payment_status)}</div>
                  </div>
                  {getStatusBadge(order.status)}
                </div>

                {/* Detail Item Menu */}
                <div className="p-4 flex-1 space-y-2">
                  <span className="text-[10px] font-black text-stone-400 uppercase tracking-wider block">Daftar Menu:</span>
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {order.order_items?.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs">
                        <span className="text-stone-700 font-medium">
                          {item.quantity}x {item.products?.name || "Menu Kedai"}
                        </span>
                        <span className="text-stone-400">@Rp {item.price_at_purchase?.toLocaleString("id-ID")}</span>
                      </div>
                    ))}
                    {(!order.order_items || order.order_items.length === 0) && (
                      <span className="text-xs text-stone-400 italic">Tidak ada item menu tercatat</span>
                    )}
                  </div>
                  <div className="pt-2 border-t border-dashed flex justify-between items-center text-xs font-black text-stone-800">
                    <span>Total Bayar:</span>
                    <span className="text-amber-700">Rp {order.total_price?.toLocaleString("id-ID")}</span>
                  </div>
                </div>

                {/* Kontrol Tombol Aksi Status Admin */}
                <div className="p-3 bg-stone-50 border-t flex flex-col gap-2">
                  
                  {/* TOMBOL TOGGLE STATUS PEMBAYARAN */}
                  <button
                    onClick={() => handleTogglePaymentStatus(order.id, order.payment_status)}
                    disabled={isCardLoading} // Tombol mati total saat loading berjalan
                    className={`py-1.5 px-3 font-bold text-xs rounded-xl border flex items-center justify-center gap-1.5 transition-all ${
                      order.payment_status?.toLowerCase() === "paid" || order.payment_status === "Lunas"
                        ? "bg-stone-100 hover:bg-stone-200 text-stone-700 border-stone-300"
                        : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-300"
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {isCardLoading ? (
                      <FiRefreshCw size={13} className="animate-spin" /> // Spinner menggantikan icon kartu saat loading
                    ) : (
                      <FiCreditCard size={13} />
                    )}
                    {isCardLoading 
                      ? "PROSESING..." 
                      : (order.payment_status?.toLowerCase() === "paid" || order.payment_status === "Lunas"
                        ? "UBAH JADI BELUM BAYAR"
                        : "KONFIRMASI LUNAS (+POIN)")}
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    {(order.status === "pending" || !order.status) && (
                      <>
                        <button
                          onClick={() => handleUpdateStatus(order.id, "rejected")}
                          disabled={isCardLoading}
                          className="py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-black text-xs rounded-xl border border-rose-200 flex items-center justify-center gap-1 transition-all disabled:opacity-50"
                        >
                          <FiX size={12} /> TOLAK
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(order.id, "process")}
                          disabled={isCardLoading}
                          className="py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-black text-xs rounded-xl flex items-center justify-center gap-1 transition-all shadow-sm disabled:opacity-50"
                        >
                          {isCardLoading ? (
                            <FiRefreshCw size={12} className="animate-spin" />
                          ) : (
                            <FiActivity size={12} />
                          )} 
                          {isCardLoading ? "PROSES..." : "PROSES"}
                        </button>
                      </>
                    )}

                    {order.status === "process" && (
                      <button
                        onClick={() => handleUpdateStatus(order.id, "completed")}
                        disabled={isCardLoading}
                        className="col-span-2 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl flex items-center justify-center gap-1 transition-all shadow-sm disabled:opacity-50"
                      >
                        {isCardLoading ? (
                          <FiRefreshCw size={14} className="animate-spin" />
                        ) : (
                          <FiCheck size={14} />
                        )}
                        {isCardLoading ? "MENYIMPAN..." : "SELESAIKAN PESANAN"}
                      </button>
                    )}

                    {(order.status === "completed" || order.status === "rejected") && (
                      <div className="col-span-2 text-center text-[11px] text-stone-400 font-medium py-1">
                        Pesanan ini telah selesai diarsip.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
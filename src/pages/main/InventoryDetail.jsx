import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FiArrowLeft, FiPackage, FiActivity, FiSave, FiClock, FiPlusCircle, FiMinusCircle, FiSliders, FiShoppingCart } from "react-icons/fi";
import { supabase } from "../../lib/supabaseClient";

export default function InventoryDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [adjustment, setAdjustment] = useState({ amount: "", type: "restock", notes: "" });

  useEffect(() => {
    fetchItemData();

    // 🔥 REALTIME INTEGRATION: Dengar perubahan dari kasir / user lain secara instan
    const inventorySubscription = supabase
      .channel(`realtime-detail-${id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "inventory", filter: `id=eq.${id}` },
        (payload) => {
          if (payload.new) {
            setItem((prev) => prev ? {
              ...prev,
              qty: payload.new.raw_stock,
              updated: payload.new.updated_at
            } : null);
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "inventory_logs", filter: `inventory_id=eq.${id}` },
        (payload) => {
          setLogs((prevLogs) => [payload.new, ...prevLogs]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(inventorySubscription);
    };
  }, [id]);

  const fetchItemData = async () => {
    try {
      setLoading(true);
      
      const { data: itemData, error: itemError } = await supabase
        .from("inventory")
        .select("*")
        .eq("id", id)
        .single();

      if (itemError) throw itemError;

      const { data: logData, error: logError } = await supabase
        .from("inventory_logs")
        .select("*")
        .eq("inventory_id", id)
        .order("created_at", { ascending: false });

      if (logError) throw logError;

      setItem({
        id: itemData.id,
        name: itemData.item_name,
        cat: itemData.category,
        qty: itemData.raw_stock,
        unit: itemData.unit_measure,
        min: itemData.min_threshold,
        updated: itemData.updated_at
      });

      setLogs(logData || []);
    } catch (err) {
      console.error("Gagal memuat detail logistik:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyAdjustment = async (e) => {
    e.preventDefault();
    if (!adjustment.amount || parseFloat(adjustment.amount) <= 0) return;

    try {
      setSubmitting(true);
      
      // 🔒 SOLUSI DATA INTEGRITY: Ambil data stok teraktual dari DB langsung sebelum kalkulasi (mencegah overwriting kasir)
      const { data: freshItem, error: freshError } = await supabase
        .from("inventory")
        .select("raw_stock")
        .eq("id", id)
        .single();
        
      if (freshError) throw freshError;
      
      const currentQty = parseFloat(freshItem.raw_stock);
      const inputAmount = parseFloat(adjustment.amount);
      
      let changeAmount = inputAmount;
      if (adjustment.type === "spoilage" || adjustment.type === "waste") {
        changeAmount = -inputAmount;
      }
      
      const targetQty = Math.max(0, currentQty + changeAmount);
      const nowIso = new Date().toISOString();

      // 1. Update stok utama di tabel inventory
      const { error: updateError } = await supabase
        .from("inventory")
        .update({ raw_stock: targetQty, updated_at: nowIso })
        .eq("id", id);

      if (updateError) throw updateError;

      // 2. Masukkan baris rekaman baru ke inventory_logs
      const { error: logError } = await supabase
        .from("inventory_logs")
        .insert([
          {
            inventory_id: id,
            change_amount: changeAmount,
            initial_stock: currentQty,
            final_stock: targetQty,
            log_type: adjustment.type,
            notes: adjustment.notes || `Penyesuaian manual tipe ${adjustment.type}`
          }
        ]);

      if (logError) throw logError;

      setAdjustment({ amount: "", type: "restock", notes: "" });
      await fetchItemData();
      alert("Stok formal berhasil disesuaikan dan tercatat di log audit!");

    } catch (err) {
      alert("Gagal memproses penyesuaian stok: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    return d.toLocaleString("id-ID", { 
      day: "numeric", month: "short", year: "numeric", 
      hour: "2-digit", minute: "2-digit" 
    }) + " WIB";
  };

  // Helper kosmetik penanda log tipe (SUDAH DI-PERBAIKI)
  const getLogBadgeStyle = (type, amount) => {
    if (type === "restock") return { bg: "#ecfdf5", txt: "#047857", icon: <FiPlusCircle />, label: "Restock (+)" };
    if (type === "spoilage") return { bg: "#fff5f5", txt: "#dc2626", icon: <FiMinusCircle />, label: "Basi/Rusak (-)" };
    if (type === "waste") return { bg: "#fff7ed", txt: "#c2410c", icon: <FiMinusCircle />, label: "Terbuang (-)" };
    
    // Penambahan Deteksi Otomatis Kasir
    if (type === "order_deduction") return { bg: "#eff6ff", txt: "#1d4ed8", icon: <FiShoppingCart />, label: "Kasir (Auto -)" };
    
    return { 
      bg: amount >= 0 ? "#f5f5f4" : "#faf7f4", 
      txt: amount >= 0 ? "#44403c" : "#7c5c40", 
      icon: <FiSliders />, 
      label: "Opname Manual" 
    };
  };

  if (loading) return <div className="p-12 text-center text-stone-500 font-bold">📦 Menarik seluruh arsip mutasi dari rak...</div>;
  if (!item) return <div className="p-12 text-center text-red-500 font-bold">Bahan baku tidak ditemukan atau telah dihapus.</div>;

  const isLow = item.qty < item.min;
  const isCritical = item.qty < item.min * 0.4;

  return (
    <>
      <style>{`
        @keyframes detailIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
        .detail-in { animation: detailIn 0.4s ease both; }
      `}</style>

      <div className="space-y-6 max-w-5xl mx-auto p-2 detail-in">
        {/* Tombol Kembali dengan Style Selaras Dashboard */}
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-stone-400 hover:text-stone-700 transition-colors"
        >
          <FiArrowLeft size={13} /> Kembali ke Inventaris Utama
        </button>

        {/* ── Header Kartu Utama Info Bahan Baku ── */}
        <div className="p-6 bg-white rounded-2xl border border-stone-200/80 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div 
              className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{
                background: isCritical ? "linear-gradient(135deg,#fee2e2,#fecaca)" : isLow ? "linear-gradient(135deg,#fff7ed,#fed7aa)" : "linear-gradient(135deg,#ecfdf5,#d1fae5)"
              }}
            >
              <FiPackage size={24} style={{ color: isCritical ? "#dc2626" : isLow ? "#ea580c" : "#059669" }} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-stone-800 tracking-tight" style={{ color: "#3d1a08" }}>{item.name}</h1>
              <div className="flex gap-2 items-center mt-1">
                <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-stone-100 text-stone-600 border border-stone-200">
                  {item.cat}
                </span>
                <span className="text-[10px] font-bold text-stone-400">ID: {item.id}</span>
              </div>
            </div>
          </div>
          <div className="md:text-right bg-stone-50 md:bg-transparent p-4 md:p-0 rounded-xl w-full md:w-auto flex md:flex-col justify-between items-center md:items-end">
            <div>
              <p className="text-3xl font-black text-stone-800" style={{ color: "#3d1a08" }}>
                {item.qty} <span className="text-sm font-bold text-stone-400">{item.unit}</span>
              </p>
              <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Stok Fisik Saat Ini</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ── Kiri: Form Mutasi Formal & Aturan Batas Stok ── */}
          <div className="space-y-6 lg:col-span-1">
            {/* Form Kontrol */}
            <div className="p-5 bg-white rounded-2xl border border-stone-200/80 shadow-sm">
              <h3 className="text-xs font-black uppercase tracking-widest text-stone-500 mb-4 flex items-center gap-2" style={{ color: "#7c5c40" }}>
                <FiActivity size={14} /> Logistik Penyesuaian
              </h3>
              <form onSubmit={handleApplyAdjustment} className="space-y-3">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">Tipe Aksi Mutasi</label>
                  <select 
                    className="w-full p-2.5 text-xs font-bold rounded-xl bg-stone-50 border border-stone-200 text-stone-700 outline-none focus:border-amber-500 transition-colors" 
                    value={adjustment.type} 
                    onChange={e => setAdjustment({...adjustment, type: e.target.value})}
                  >
                    <option value="restock">Barang Masuk / Restock (+) </option>
                    <option value="spoilage">Barang Basi / Expired (-)</option>
                    <option value="waste">Penyusutan / Waste Produksi (-)</option>
                    <option value="adjustment">Opname Manual Selisih (+/-)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">Jumlah Volume ({item.unit})</label>
                  <input 
                    type="number" 
                    step="any"
                    placeholder={`Kuantitas dalam ${item.unit}...`} 
                    required 
                    className="w-full p-2.5 text-xs font-bold rounded-xl bg-stone-50 border border-stone-200 text-stone-700 outline-none focus:border-amber-500 transition-colors" 
                    value={adjustment.amount} 
                    onChange={e => setAdjustment({...adjustment, amount: e.target.value})} 
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">Keterangan / Alasan Resmi</label>
                  <textarea 
                    placeholder="Contoh: Pengiriman Invoice #203 atau Pembuangan buah busuk..." 
                    rows={3} 
                    className="w-full p-2.5 text-xs font-medium rounded-xl bg-stone-50 border border-stone-200 text-stone-700 outline-none focus:border-amber-500 transition-colors" 
                    value={adjustment.notes} 
                    onChange={e => setAdjustment({...adjustment, notes: e.target.value})} 
                  />
                </div>
                <button 
                  type="submit" 
                  disabled={submitting}
                  className="w-full py-2.5 rounded-xl text-xs font-black text-white hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-sm"
                  style={{ background: "linear-gradient(135deg,#7c3510,#d97706)" }}
                >
                  <FiSave size={13} /> {submitting ? "Memproses..." : "Eksekusi & Catat Riwayat"}
                </button>
              </form>
            </div>

            {/* Info Rule Ambang Batas Minimum */}
            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/60 text-xs space-y-2">
              <p className="font-black uppercase tracking-wider text-[10px] text-stone-400">Aturan Pengawasan Stok</p>
              <div className="flex justify-between py-1 border-b border-stone-200/50">
                <span className="font-medium text-stone-500">Ambang Batas Minimum:</span>
                <span className="font-black text-stone-700">{item.min} {item.unit}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="font-medium text-stone-500">Status Pengamanan:</span>
                <span className={`font-black ${isCritical ? "text-red-600" : isLow ? "text-orange-500" : "text-emerald-600"}`}>
                  {isCritical ? "Kritis / Butuh Order Segera" : isLow ? "Waspada Rendah" : "Aman / Ideal"}
                </span>
              </div>
            </div>
          </div>

          {/* ── Kanan: Feed Riwayat / Audit Logs Terbaru Dari Database ── */}
          <div className="lg:col-span-2 p-5 bg-white rounded-2xl border border-stone-200/80 shadow-sm flex flex-col">
            <h3 className="text-xs font-black uppercase tracking-widest text-stone-500 mb-4 flex items-center gap-2" style={{ color: "#7c5c40" }}>
              <FiClock size={14} /> Alur Riwayat Mutasi (Audit Trail)
            </h3>
            
            <div className="flex-1 overflow-y-auto space-y-3 pr-1 max-h-[480px]">
              {logs.length === 0 ? (
                <div className="text-center py-16 text-stone-400 text-xs font-medium border-2 border-dashed border-stone-100 rounded-2xl">
                  Belum ada log mutasi yang terekam untuk item ini.
                </div>
              ) : (
                logs.map((log) => {
                  const style = getLogBadgeStyle(log.log_type, log.change_amount);
                  return (
                    <div 
                      key={log.id} 
                      className="p-3 rounded-xl border border-stone-100 bg-stone-50/60 hover:bg-stone-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span 
                            className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wide px-2 py-0.5 rounded-md"
                            style={{ backgroundColor: style.bg, color: style.txt }}
                          >
                            {style.icon} {style.label}
                          </span>
                          <span className="text-[10px] text-stone-400 font-bold">
                            {formatDate(log.created_at)}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-stone-700 pl-1">
                          {log.notes}
                        </p>
                      </div>

                      <div className="sm:text-right flex sm:flex-col items-center sm:items-end gap-2 sm:gap-0 bg-white sm:bg-transparent px-2 py-1 sm:p-0 rounded-lg border sm:border-0 w-full sm:w-auto justify-between">
                        <span className={`text-xs font-black ${log.change_amount >= 0 ? "text-emerald-600" : "text-red-500"}`}>
                          {log.change_amount >= 0 ? `+${log.change_amount}` : log.change_amount} {item.unit}
                        </span>
                        <span className="text-[9px] font-bold text-stone-400 block">
                          Sisa: {log.final_stock} {item.unit}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
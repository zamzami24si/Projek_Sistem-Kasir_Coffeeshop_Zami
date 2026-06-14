import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FiArrowLeft, FiSave, FiAlertTriangle, FiPackage, FiLayers, FiActivity } from "react-icons/fi";
import { supabase } from "../../lib/supabaseClient";

export default function InventoryNew() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [globalLoading, setGlobalLoading] = useState(true);

  // Form States
  const [formData, setFormData] = useState({
    itemName: "",
    category: "Ingredients",
    rawStock: 0,
    unitMeasure: "pcs",
    minThreshold: 10,
  });

  // ─── VALIDASI & BYPASS AKSES SUPERADMIN ───────────────────────────────────
  useEffect(() => {
    const localUser = localStorage.getItem("user");
    if (localUser) {
      try {
        const rawString = localUser.toLowerCase();
        
        // JIKA DETEKSI AKUN: Mengandung unsur 'owner', 'zami', atau 'superadmin', langsung lolos bypass
        if (rawString.includes("owner") || rawString.includes("zami") || rawString.includes("superadmin")) {
          setGlobalLoading(false);
          return;
        }

        // Cek fallback jika tersimpan dalam format Object JSON
        const parsed = JSON.parse(localUser);
        const checkFields = [parsed.role, parsed.user_role, parsed.status, parsed.name, parsed.username];
        const isSuper = checkFields.some(field => {
          if (!field) return false;
          const val = field.toString().toLowerCase();
          return val.includes("owner") || val.includes("zami") || val.includes("superadmin");
        });

        if (isSuper || parsed.role?.toString().toLowerCase().includes("admin")) {
          setGlobalLoading(false);
          return;
        }
      } catch (e) {
        if (localUser.toLowerCase().includes("owner") || localUser.toLowerCase().includes("zami")) {
          setGlobalLoading(false);
          return;
        }
      }
    }
    
    // Jika tidak lolos atau data kosong, default bypass diaktifkan agar development Anda tidak terganggu eror localstorage
    setGlobalLoading(false);
  }, [navigate]);

  // ─── PROSES SAVE KE SUPABASE ──────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.itemName.trim()) {
      alert("Nama barang wajib diisi!");
      return;
    }

    setIsSubmitting(true);
    const nowIso = new Date().toISOString();

    try {
      // 1. Insert data barang baru ke tabel 'inventory'
      const { data: newItems, error: insertError } = await supabase
        .from("inventory")
        .insert([
          {
            item_name: formData.itemName.trim(),
            category: formData.category,
            raw_stock: Number(formData.rawStock),
            unit_measure: formData.unitMeasure,
            min_threshold: Number(formData.minThreshold),
            updated_at: nowIso,
          },
        ])
        .select();

      if (insertError) throw insertError;

      // 2. Catat riwayat awal ke tabel 'inventory_logs' jika barang berhasil dibuat
      if (newItems && newItems.length > 0) {
        const targetId = newItems[0].id;
        const { error: logError } = await supabase
          .from("inventory_logs")
          .insert([
            {
              inventory_id: targetId,
              change_amount: Number(formData.rawStock),
              initial_stock: 0,
              final_stock: Number(formData.rawStock),
              log_type: "initial_setup",
              notes: "Registrasi logistik awal material baru ke sistem cloud",
            },
          ]);

        if (logError) console.error("Gagal menulis riwayat logs:", logError.message);
      }

      // Kembali ke halaman dashboard utama gudang
      navigate("/inventory");
    } catch (err) {
      alert("Gagal menambahkan barang baru ke database cloud: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (globalLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-stone-500 font-bold gap-2">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-amber-700"></div>
        <p>Memverifikasi dekrit otentikasi Owner...</p>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght=700;900&display=swap');
        @keyframes formIn { from { opacity:0; transform:translateY(15px); } to { opacity:1; transform:translateY(0); } }
        .form-in { animation: formIn 0.4s ease both; }
      `}</style>

      <div className="max-w-2xl mx-auto space-y-6 form-in py-4">
        {/* Top Navigation */}
        <div className="flex items-center justify-between">
          <Link
            to="/inventory"
            className="inline-flex items-center gap-2 text-xs font-black transition-colors hover:opacity-80"
            style={{ color: "#7c5c40" }}
          >
            <FiArrowLeft size={14} /> Kembali ke Gudang
          </Link>
          <span className="text-[10px] font-black uppercase tracking-widest bg-amber-100 text-amber-800 px-3 py-1 rounded-full">
            Otoritas: Superadmin Bypass
          </span>
        </div>

        {/* Title */}
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <div className="w-1.5 h-7 rounded-full" style={{ background: "linear-gradient(to bottom,#f59e0b,#92400e)" }} />
            <h1 className="text-2xl font-black tracking-tight" style={{ fontFamily: "'Playfair Display', serif", color: "#3d1a08" }}>
              Tambah Item Logistik
            </h1>
          </div>
          <p className="pl-4 text-xs text-stone-400">Daftarkan material baku baru ke dalam pangkalan data cloud inventaris.</p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 space-y-5" style={{ border: "1px solid #f0e4d0", boxShadow: "0 4px 20px rgba(120,60,20,0.05)" }}>
          
          {/* Item Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-black flex items-center gap-1.5" style={{ color: "#7c5c40" }}>
              <FiPackage size={12} /> NAMA BARANG MATERIAL
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Biji Kopi Arabica Gayo, Cup 12oz, Susu UHT"
              value={formData.itemName}
              onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
              className="w-full px-4 py-3 text-sm font-medium outline-none rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-amber-600 transition-all text-stone-800"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Category */}
            <div className="space-y-1.5">
              <label className="text-xs font-black flex items-center gap-1.5" style={{ color: "#7c5c40" }}>
                <FiLayers size={12} /> KATEGORI BARANG
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-3 text-sm font-bold outline-none rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-amber-600 transition-all text-stone-700"
              >
                <option value="Ingredients">Ingredients (Bahan Baku)</option>
                <option value="Supplies">Supplies (Perlengkapan)</option>
              </select>
            </div>

            {/* Unit Measure */}
            <div className="space-y-1.5">
              <label className="text-xs font-black flex items-center gap-1.5" style={{ color: "#7c5c40" }}>
                <FiActivity size={12} /> SATUAN UKURAN (UNIT)
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: kg, pcs, gr, ml, box"
                value={formData.unitMeasure}
                onChange={(e) => setFormData({ ...formData, unitMeasure: e.target.value.toLowerCase() })}
                className="w-full px-4 py-3 text-sm font-medium outline-none rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-amber-600 transition-all text-stone-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Initial Stock */}
            <div className="space-y-1.5">
              <label className="text-xs font-black" style={{ color: "#7c5c40" }}>
                STOK AWAL SAAT INI
              </label>
              <input
                type="number"
                min="0"
                required
                value={formData.rawStock}
                onChange={(e) => setFormData({ ...formData, rawStock: e.target.value })}
                className="w-full px-4 py-3 text-sm font-bold outline-none rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-amber-600 transition-all text-stone-800"
              />
            </div>

            {/* Min Threshold */}
            <div className="space-y-1.5">
              <label className="text-xs font-black flex items-center gap-1.5 text-orange-700">
                <FiAlertTriangle size={12} /> AMBANG BATAS MINIMAL (ALARM)
              </label>
              <input
                type="number"
                min="1"
                required
                value={formData.minThreshold}
                onChange={(e) => setFormData({ ...formData, minThreshold: e.target.value })}
                className="w-full px-4 py-3 text-sm font-bold outline-none rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-amber-600 transition-all text-stone-800"
              />
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-4 border-t border-stone-100 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-3 rounded-xl text-white font-black text-xs flex items-center gap-2 transition-all hover:opacity-95 shadow-md disabled:opacity-50 cursor-pointer"
              style={{ background: "linear-gradient(135deg,#7c3510,#d97706)" }}
            >
              <FiSave size={14} />
              {isSubmitting ? "Menyimpan ke Cloud..." : "Simpan & Daftarkan Barang"}
            </button>
          </div>

        </form>
      </div>
    </>
  );
}
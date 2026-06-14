import React, { useState, useEffect } from "react";
import { supabase } from "../../lib/supabaseClient";
import * as FiIcons from "react-icons/fi";

export default function Promotions() {
  const [promoList, setPromoList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [userPoints, setUserPoints] = useState(0); 
  const [dbUserId, setDbUserId] = useState(null); 

  // Menyimpan history klaim dalam bentuk ID voucher (UUID String)
  const [claimedVouchers, setClaimedVouchers] = useState({});

  // State Form Tambah Promo (Superadmin)
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPromo, setNewPromo] = useState({
    code: "",
    discount_percentage: "",
    min_purchase: "",
    point_cost: "",
    valid_until: "", 
  });

  // DIATUR ULANG: Menjamin urutan fetch berjalan sinkron satu per satu
  useEffect(() => {
    const initComponent = async () => {
      const local = localStorage.getItem("user");
      if (local) {
        try {
          const parsedUser = JSON.parse(local);
          setCurrentUser(parsedUser);
          
          // Ambil ID asli & Poin terlebih dahulu, tunggu hingga selesai
          const verifiedId = await fetchUserPointsAndRealId(parsedUser);
          
          // Jalankan fetch riwayat hanya jika ID terverifikasi ditemukan
          if (verifiedId) {
            await fetchUserClaimedHistory(parsedUser, verifiedId);
          }
        } catch (e) {
          console.error("Gagal membaca session user:", e);
        }
      }
      await fetchPromotions();
    };

    initComponent();
  }, []);

  const roleUser = (currentUser?.role || "").toLowerCase();
  const isSuperadmin = roleUser === "superadmin" || roleUser === "super_admin";

  // 1. AMBIL DATA POIN & ID ASLI USER (DIUBAH mengembalikan nilai ID)
  const fetchUserPointsAndRealId = async (user) => {
    if (!user?.id) return null;
    
    const isUuid = typeof user.id === "string" && user.id.includes("-");
    const targetTable = isUuid ? "profiles" : "users";

    try {
      const { data, error } = await supabase
        .from(targetTable)
        .select("id, total_points")
        .eq("id", user.id)
        .maybeSingle();

      if (error) throw error;
      if (data) {
        setUserPoints(data.total_points || 0);
        setDbUserId(data.id);
        return data.id; // Kembalikan ID asli untuk dipakai fungsi berikutnya
      }
    } catch (err) {
      console.error(`Gagal mengambil data user:`, err.message);
    }
    return null;
  };

  // 2. FUNGSI CEK RIWAYAT KLAIM USER (DIREVISI: Menerima parameter fallback ID langsung)
  const fetchUserClaimedHistory = async (user, fallbackId) => {
    const activeId = fallbackId || dbUserId;
    if (!user?.id || isSuperadmin || !activeId) return;

    try {
      // Hilangkan paksaan parseInt jika skemanya mendeteksi UUID string
      const searchUserId = typeof activeId === "string" && activeId.includes("-") 
        ? activeId 
        : parseInt(activeId);

      const { data, error } = await supabase
        .from("user_vouchers")
        .select("voucher_id")
        .eq("user_id", searchUserId);

      if (error) throw error;

      if (data) {
        const historyObj = {};
        data.forEach(item => {
          if (item.voucher_id) {
            historyObj[item.voucher_id] = true;
          }
        });
        setClaimedVouchers(historyObj);
      }
    } catch (err) {
      console.error("Gagal memuat riwayat klaim voucher:", err.message);
    }
  };

  // 3. AMBIL KATALOG VOUCHER
  const fetchPromotions = async () => {
    setLoading(true);
    try {
      const today = new Date().toISOString().split("T")[0]; 

      const { data, error } = await supabase
        .from("vouchers")
        .select("*")
        .eq("is_active", true)
        .or(`valid_until.gte.${today},valid_until.is.null`) 
        .order("id", { ascending: false }); 

      if (error) throw error;
      setPromoList(data || []);
    } catch (err) {
      console.error("Gagal memuat katalog voucher:", err.message);
    } finally {
      setLoading(false);
    }
  };

  // 4. FUNGSI KLAIM VOUCHER (DIREVISI TOTAL: Bebas dari penumpukan konversi tipe data cacat)
  const handleRedeemPoints = async (promo) => {
    if (claimedVouchers[promo.id]) {
      alert(`⚠️ Anda sudah pernah mengklaim voucher "${promo.code}" ini sebelumnya.`);
      return;
    }

    if (isSuperadmin) {
      alert(`💡 Preview Mode Superadmin HQ.\nKode Voucher: ${promo.code}`);
      return;
    }

    const cost = promo.point_cost || 0;
    if (userPoints < cost) {
      alert(`⚠️ Poin tidak cukup! Anda memerlukan ${cost} Pts. Poin sekarang: ${userPoints} Pts.`);
      return;
    }

    const targetId = dbUserId || currentUser?.id;
    if (!targetId) {
      alert("⚠️ ID Pengguna tidak ditemukan. Silakan refresh halaman.");
      return;
    }

    const konfirmasi = window.confirm(`Tukarkan ${cost} Poin untuk klaim voucher potongan ${promo.discount_percentage}%?`);
    if (!konfirmasi) return;

    // Deteksi tipe ID secara aman tanpa merusak format UUID asli jika itu string
    const safeUserId = typeof targetId === "string" && targetId.includes("-")
      ? targetId
      : parseInt(targetId);

    const safeVoucherId = promo.id; 

    try {
      // Cek duplikasi langsung ke tabel database relasional
      const { data: existingClaim, error: checkError } = await supabase
        .from("user_vouchers")
        .select("id")
        .eq("user_id", safeUserId) 
        .eq("voucher_id", safeVoucherId)
        .maybeSingle();

      if (checkError) throw checkError;
      
      if (existingClaim) {
        alert("⚠️ System Detect: Anda sudah memiliki voucher ini di data riwayat.");
        setClaimedVouchers(prev => ({ ...prev, [promo.id]: true }));
        return;
      }

      const sisaPoinAkhir = userPoints - cost;
      const isUuid = typeof currentUser.id === "string" && currentUser.id.includes("-");
      const targetTable = isUuid ? "profiles" : "users";

      // 1. Potong poin user di tabel asalnya
      const { error: userError } = await supabase
        .from(targetTable)
        .update({ total_points: sisaPoinAkhir })
        .eq("id", currentUser.id);

      if (userError) throw userError;

      // 2. Masukkan data log klaim ke user_vouchers
      const { error: insertError } = await supabase
        .from("user_vouchers")
        .insert([{ user_id: safeUserId, voucher_id: safeVoucherId }]);

      if (insertError) throw insertError;

      // Update state aplikasi jika transaksi database sukses seluruhnya
      setUserPoints(sisaPoinAkhir);
      setClaimedVouchers(prev => ({ ...prev, [promo.id]: true })); 

      alert(`🎉 PENUKARAN BERHASIL!\nKode voucher dibuka: ${promo.code}\nSilakan gunakan pada menu transaksi belanja.`);
    } catch (err) {
      alert("Gagal memproses klaim poin: " + err.message);
    }
  };

  // 5. TAMBAH PROMO BARU
  const handleAddPromotion = async (e) => {
    e.preventDefault();
    if (!newPromo.code || !newPromo.discount_percentage || !newPromo.point_cost || !newPromo.valid_until) {
      alert("Mohon lengkapi semua data utama promo!");
      return;
    }

    try {
      const { error } = await supabase
        .from("vouchers")
        .insert([
          {
            code: newPromo.code.toUpperCase(),
            discount_percentage: parseInt(newPromo.discount_percentage),
            min_purchase: parseInt(newPromo.min_purchase) || 0,
            point_cost: parseInt(newPromo.point_cost),
            valid_until: newPromo.valid_until, 
            is_active: true, 
          },
        ]);

      if (error) throw error;

      alert("🎉 Sukses membuat voucher promo baru!");
      setShowAddModal(false);
      setNewPromo({ code: "", discount_percentage: "", min_purchase: "", point_cost: "", valid_until: "" });
      fetchPromotions(); 
    } catch (err) {
      alert("Gagal menambahkan promo: " + err.message);
    }
  };

  // 6. HAPUS PROMO
  const handleDeletePromotion = async (id, code) => {
    const konfirmasi = window.confirm(`Apakah Anda yakin ingin menghapus promo "${code}"?`);
    if (!konfirmasi) return;

    try {
      const { error } = await supabase
        .from("vouchers")
        .update({ is_active: false }) 
        .eq("id", id); 

      if (error) throw error;

      alert(`🗑️ Promo ${code} berhasil dihapus.`);
      fetchPromotions(); 
    } catch (err) {
      alert("Gagal menghapus promo: " + err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-stone-400 gap-4 bg-gradient-to-br from-stone-950 via-stone-900 to-amber-950/40 rounded-3xl border border-stone-800">
        <div className="relative w-10 h-10">
          <div className="absolute inset-0 rounded-full border-4 border-stone-800"></div>
          <div className="absolute inset-0 rounded-full border-4 border-amber-600 border-t-transparent animate-spin"></div>
        </div>
        <p className="text-sm font-semibold tracking-wide text-stone-400 animate-pulse">Sinkronisasi database...</p>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-stone-950 via-stone-900 to-amber-950/60 rounded-[2.5rem] border border-stone-800/60 shadow-2xl relative overflow-hidden p-4 sm:p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-amber-900/10 rounded-full blur-[140px] pointer-events-none -z-10" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:32px_32px] opacity-30 pointer-events-none -z-10" />

        {/* Header Section */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 p-6 sm:p-8 bg-gradient-to-br from-stone-900/90 to-stone-950/80 backdrop-blur-md border border-stone-800/80 rounded-3xl shadow-xl text-white relative overflow-hidden">
          <div className="space-y-2 relative z-10">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-xl">
                <FiIcons.FiGift size={24} />
              </div>
              <div>
                <p className="text-[10px] uppercase font-black tracking-widest text-amber-500/80">Loyalty Rewards</p>
                <h1 className="text-2xl md:text-3xl font-black tracking-tight font-serif text-stone-100">
                  Point & Discounts Catalog
                </h1>
              </div>
            </div>
            <p className="text-xs md:text-sm text-stone-400 max-w-xl leading-relaxed">
              Tukarkan akumulasi poin loyalty Anda menjadi voucher potongan diskon belanja langsung untuk setiap menu andalan kami.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full lg:w-auto relative z-10">
            <div className="px-5 py-3.5 bg-stone-900/80 backdrop-blur-md border border-stone-800 rounded-2xl flex items-center justify-center gap-3 text-white font-bold text-sm shadow-inner">
              <FiIcons.FiAward size={18} className="text-amber-400" />
              <span className="tracking-wide">
                {isSuperadmin ? (
                  <span className="text-amber-400 font-extrabold flex items-center gap-1.5">
                    <FiIcons.FiShield size={14} /> Akses: Superadmin HQ
                  </span>
                ) : (
                  <>Poin Anda: <span className="text-amber-400 font-black text-base">{userPoints.toLocaleString("id-ID")}</span> Pts</>
                )}
              </span>
            </div>

            {isSuperadmin && (
              <button
                onClick={() => setShowAddModal(true)}
                className="px-5 py-3.5 bg-amber-600 hover:bg-amber-500 text-stone-950 rounded-2xl text-sm font-black flex items-center justify-center gap-2 shadow-lg cursor-pointer"
              >
                <FiIcons.FiPlus size={16} className="stroke-[3]" />
                Tambah Promo Baru
              </button>
            )}
          </div>
        </div>

        {/* Grid Catalog Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
          {promoList.length === 0 ? (
            <div className="col-span-full bg-stone-900/40 backdrop-blur-sm py-20 rounded-3xl text-center border border-dashed border-stone-800 flex flex-col items-center justify-center max-w-md mx-auto w-full">
              <div className="p-4 bg-stone-900 rounded-2xl text-stone-500 mb-4 to-stone-800">
                <FiIcons.FiGift size={36} />
              </div>
              <h3 className="text-base font-bold text-stone-300 mb-1">Katalog Masih Kosong</h3>
            </div>
          ) : (
            promoList.map((promo) => {
              const isAffordable = isSuperadmin || userPoints >= (promo.point_cost || 0);
              const hasClaimed = claimedVouchers[promo.id]; 

              return (
                <div 
                  key={promo.id} 
                  className={`bg-stone-900/80 backdrop-blur-md rounded-3xl border overflow-hidden flex flex-col justify-between relative shadow-xl transition-all duration-300 ${
                    hasClaimed ? "border-emerald-950 opacity-75" : "border-stone-800/90 hover:border-amber-700/40 hover:shadow-2xl"
                  }`}
                >
                  {isSuperadmin && (
                    <button
                      onClick={() => handleDeletePromotion(promo.id, promo.code)}
                      className="absolute top-4 right-4 z-20 p-2.5 bg-red-950/80 border border-red-800/40 text-red-400 hover:bg-red-600 hover:text-white rounded-xl cursor-pointer"
                    >
                      <FiIcons.FiTrash2 size={14} />
                    </button>
                  )}

                  <div className="p-6 bg-gradient-to-br from-stone-900 via-stone-900 to-stone-950/40 border-b-2 border-dashed border-stone-950 relative overflow-hidden">
                    <span className={`inline-flex items-center gap-1.5 text-[10px] font-black border px-2.5 py-1 rounded-lg uppercase tracking-wider mb-3 ${
                      hasClaimed 
                        ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" 
                        : "text-amber-400 bg-amber-500/10 border-amber-500/20"
                    }`}>
                      <FiIcons.FiPercent size={11} />
                      Potongan {promo.discount_percentage}%
                    </span>

                    <h3 className="text-2xl font-black tracking-tight font-mono truncate pr-12">
                      {hasClaimed || isSuperadmin ? (
                        <span className="text-amber-400">{promo.code}</span>
                      ) : (
                        <span className="text-stone-600 tracking-widest select-none bg-stone-950 px-2 py-0.5 rounded border border-stone-800 text-lg font-sans">
                          •••••••••
                        </span>
                      )}
                    </h3>
                  </div>

                  <div className="p-6 flex flex-col justify-between flex-1 space-y-5 bg-gradient-to-b from-stone-900/40 to-stone-900 relative">
                    <div className="space-y-2 text-xs text-stone-400 font-medium">
                      <div className="flex items-center gap-2.5 bg-stone-950/60 p-3 rounded-xl border border-stone-800/60">
                        <FiIcons.FiShoppingCart size={14} className={hasClaimed ? "text-emerald-500" : "text-amber-600"} />
                        <p>Min. Belanja: <span className="font-bold text-stone-200">Rp {promo.min_purchase?.toLocaleString("id-ID") || 0}</span></p>
                      </div>
                    </div>

                    <div className="pt-4 flex items-center justify-between gap-4 border-t border-stone-800/60">
                      <div>
                        <p className="text-[9px] font-bold text-stone-500 uppercase tracking-wider mb-0.5">Biaya Penukaran</p>
                        <p className={`text-xl font-black tracking-tight ${hasClaimed ? "text-stone-500" : "text-amber-500"}`}>
                          {promo.point_cost || 0} <span className="text-xs font-bold text-stone-500">Pts</span>
                        </p>
                      </div>

                      <button
                        onClick={() => handleRedeemPoints(promo)}
                        className={`px-5 py-2.5 rounded-xl text-xs font-black transition-all active:scale-[0.97] ${
                          hasClaimed
                            ? "bg-emerald-950/40 text-emerald-400 border border-emerald-500/20 cursor-not-allowed opacity-90"
                            : isSuperadmin
                            ? "bg-stone-100 text-stone-950 hover:bg-stone-200 cursor-pointer"
                            : isAffordable
                            ? "bg-amber-600 text-stone-950 hover:bg-amber-500 cursor-pointer" 
                            : "bg-stone-800 text-stone-600 border border-stone-700/50 cursor-not-allowed"
                        }`}
                        disabled={!!hasClaimed}
                      >
                        {hasClaimed ? (
                          <span className="flex items-center gap-1.5"><FiIcons.FiCheckCircle size={13} /> Sudah Diklaim</span>
                        ) : isSuperadmin ? (
                          <span className="flex items-center gap-1.5"><FiIcons.FiEye size={13} /> Preview</span>
                        ) : (
                          "Tukarkan Poin"
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* MODAL POPUP FORM */}
      {showAddModal && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-stone-800 rounded-[2rem] w-full max-w-md p-6 shadow-2xl relative text-stone-200 overflow-visible">
            <button 
              type="button"
              onClick={() => setShowAddModal(false)}
              className="absolute top-5 right-5 p-2 text-stone-500 hover:text-stone-300 hover:bg-stone-800 rounded-xl cursor-pointer"
            >
              <FiIcons.FiX size={18} />
            </button>
            
            <div className="mb-6 flex items-start gap-3.5">
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-amber-400 shrink-0">
                <FiIcons.FiPlusSquare size={22} />
              </div>
              <div>
                <h2 className="text-xl font-black text-stone-100 font-serif">Buat Promo Voucher Baru</h2>
              </div>
            </div>

            <form onSubmit={handleAddPromotion} className="space-y-4 text-xs">
              <div>
                <label className="block text-stone-300 font-bold mb-1.5">Kode Voucher</label>
                <input 
                  type="text" 
                  placeholder="Contoh: COFFEE50"
                  className="w-full p-3 border border-stone-800 rounded-xl bg-stone-950 text-stone-100 font-mono uppercase font-bold text-sm focus:outline-none focus:border-amber-600"
                  value={newPromo.code}
                  onChange={(e) => setNewPromo({...newPromo, code: e.target.value})}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-stone-300 font-bold mb-1.5">Potongan (%)</label>
                  <input 
                    type="number" 
                    placeholder="10"
                    min="1" max="100"
                    className="w-full p-3 border border-stone-800 rounded-xl bg-stone-950 font-semibold text-sm focus:outline-none focus:border-amber-600"
                    value={newPromo.discount_percentage}
                    onChange={(e) => setNewPromo({...newPromo, discount_percentage: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-stone-300 font-bold mb-1.5">Harga Poin (Pts)</label>
                  <input 
                    type="number" 
                    placeholder="150"
                    className="w-full p-3 border border-stone-800 rounded-xl bg-stone-950 font-semibold text-sm focus:outline-none focus:border-amber-600"
                    value={newPromo.point_cost}
                    onChange={(e) => setNewPromo({...newPromo, point_cost: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-stone-300 font-bold mb-1.5">Minimal Belanja (Rp)</label>
                <input 
                  type="number" 
                  placeholder="50000"
                  className="w-full p-3 border border-stone-800 rounded-xl bg-stone-950 font-semibold text-sm focus:outline-none focus:border-amber-600"
                  value={newPromo.min_purchase}
                  onChange={(e) => setNewPromo({...newPromo, min_purchase: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-stone-300 font-bold mb-1.5">Masa Berlaku Voucher</label>
                <input 
                  type="date" 
                  className="w-full p-3 border border-stone-800 rounded-xl bg-stone-950 font-semibold text-sm text-stone-100 focus:outline-none focus:border-amber-600 relative z-30 [color-scheme:dark]"
                  value={newPromo.valid_until}
                  onChange={(e) => setNewPromo({...newPromo, valid_until: e.target.value})}
                  required
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl font-bold cursor-pointer transition-colors"
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  className="flex-1 py-3 bg-amber-600 hover:bg-amber-500 text-stone-950 rounded-xl font-bold shadow-lg cursor-pointer transition-colors"
                >
                  Simpan Voucher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabaseClient"; 
import { FiSave, FiLock, FiCoffee, FiCheck, FiEye, FiEyeOff, FiRefreshCw, FiUser, FiPhone, FiCalendar, FiAward, FiMail } from "react-icons/fi";

export default function Settings() {
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [updatingPwd, setUpdatingPwd] = useState(false);
  const [updatedPwd, setUpdatedPwd] = useState(false);
  
  // State Toko & Password
  const [isOpen, setIsOpen] = useState(true);
  const [storeData, setStoreData] = useState({ name: "", email: "", address: "" });
  const [newPassword, setNewPassword] = useState("");
  const [showNew, setShowNew] = useState(false);

  // State Profile User Aktif
  const [userProfile, setUserProfile] = useState({
    id: "",
    name: "",
    email: "",
    phone: "",
    birth_date: "",
    membership_tier: "Bronze",
    total_points: 0
  });

  // 1. Ambil Data Pengaturan Toko DAN Profil User Aktif
  const fetchData = async () => {
    try {
      setLoading(true);

      // LANGKAH A: Ambil Data Toko
      try {
        const { data: store, error: storeErr } = await supabase
          .from("store_settings")
          .select("*")
          .limit(1)
          .maybeSingle();
        
        if (storeErr) throw storeErr;
        if (store) {
          setStoreData({ 
            name: store.name || "", 
            email: store.email || "", 
            address: store.address || "" 
          });
          setIsOpen(store.is_open ?? true);
        }
      } catch (storeError) {
        console.error("Gagal memuat data toko:", storeError.message);
      }

      // LANGKAH B: Ambil User dari Supabase Auth (Menggunakan getUser untuk validasi server langsung)
      const { data: { user: authUser }, error: authErr } = await supabase.auth.getUser();
      if (authErr) throw authErr;

      if (authUser) {
        // Tarik data profil dari tabel profiles berdasarkan ID user auth
        const { data: profile, error: profileErr } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", authUser.id)
          .maybeSingle();

        if (profileErr) throw profileErr;

        // Set state profile secara utuh tanpa ada field penting yang kosong string
        setUserProfile({
          id: authUser.id,
          name: profile?.name || authUser.user_metadata?.name || "User",
          email: authUser.email || profile?.email || "", 
          phone: profile?.phone || "",
          birth_date: profile?.birth_date || "",
          membership_tier: profile?.membership_tier || "Bronze",
          total_points: profile?.total_points || 0
        });
      } else {
        console.warn("Tidak ada session user yang aktif.");
      }

    } catch (err) {
      console.error("Gagal sinkronisasi data pengaturan global:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const t = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(t);
  }, []);

  // 2. Simpan Perubahan Profil Toko
  const handleSaveStore = async () => {
    try {
      setSaving(true);
      const { error } = await supabase
        .from("store_settings")
        .upsert({ 
          id: 1, 
          name: storeData.name, 
          email: storeData.email, 
          address: storeData.address, 
          is_open: isOpen, 
          updated_at: new Date().toISOString() 
        });
      if (error) throw error;
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      alert("Gagal menyimpan profil toko: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  // 3. Simpan Perubahan Data Diri / Profil User
  const handleSaveUserProfile = async () => {
    if (!userProfile.id || userProfile.id.trim() === "") {
      return alert("Gagal menyimpan: ID pengguna masih kosong atau belum termuat.");
    }
    if (!userProfile.email || userProfile.email.trim() === "") {
      return alert("Gagal menyimpan: Email tidak boleh kosong.");
    }

    try {
      setSaving(true);
      
      // Ambil data terbaru dari state untuk di-upsert ke database
      const { error: profileError } = await supabase
        .from("profiles")
        .upsert({
          id: userProfile.id,
          name: userProfile.name,
          email: userProfile.email, // Mengirim data email yang valid agar lolos not-null constraint
          phone: userProfile.phone,
          birth_date: userProfile.birth_date || null,
        });

      if (profileError) throw profileError;

      // Update data user metadata di session local auth supaya sinkron
      const { error: authUpdateError } = await supabase.auth.updateUser({
        data: { name: userProfile.name }
      });

      if (authUpdateError) throw authUpdateError;

      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      alert("Gagal memperbarui data diri: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  // 4. Ubah status buka/tutup toko
  const handleToggleStoreStatus = async (status) => {
    setIsOpen(status);
    try {
      await supabase.from("store_settings").upsert({ id: 1, is_open: status });
    } catch (e) {
      console.error("Gagal memperbarui status operasional toko:", e.message);
    }
  };

  // 5. Update Password Akun
  const handleUpdatePassword = async () => {
    if (!newPassword || newPassword.length < 6) return alert("Password minimal 6 karakter!");
    try {
      setUpdatingPwd(true);
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setUpdatedPwd(true);
      setNewPassword("");
      setTimeout(() => setUpdatedPwd(false), 2500);
    } catch (err) {
      alert("Gagal ganti password: " + err.message);
    } finally {
      setUpdatingPwd(false);
    }
  };

  if (loading) {
    return (
      <div className="st-wrap" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "350px", color: "#6F3414", gap: "10px", fontSize: "0.83rem", fontWeight: "700" }}>
        <FiRefreshCw className="animate-spin" size={18} />
        <span>Sinkronisasi database profil kedai...</span>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap');
        .st-wrap { font-family: 'Plus Jakarta Sans', sans-serif; }
        .fu { opacity: 0; transform: translateY(15px); transition: opacity 0.4s ease, transform 0.4s ease; }
        .fu.show { opacity: 1; transform: translateY(0); }
        .d1 { transition-delay: 0.05s; } .d2 { transition-delay: 0.1s; } .d3 { transition-delay: 0.15s; }
        .st-header { background: linear-gradient(135deg, #2d1206 0%, #6F3414 50%, #b5652a 100%); border-radius: 20px; padding: 24px 28px; box-shadow: 0 8px 32px rgba(111,52,20,0.2); }
        .card { background:#fff; border-radius:20px; border:1.5px solid #ede8e3; box-shadow:0 4px 20px rgba(111,52,20,0.04); padding: 22px; }
        .sec-label { font-size:0.68rem; font-weight:800; letter-spacing:0.1em; text-transform:uppercase; color:#a07850; display:flex; align-items:center; gap:8px; padding-bottom:12px; border-bottom:1.5px solid #f5ede6; margin-bottom:16px; }
        .st-label { font-size:0.67rem; font-weight:800; letter-spacing:0.09em; text-transform:uppercase; color:#a07850; display:block; margin-bottom:6px; }
        .st-input { width:100%; border:1.5px solid #e8dfd7; background:#fdf9f6; border-radius:12px; padding:10px 14px; font-size:0.83rem; color:#3b1a08; outline:none; transition: all 0.2s; font-family:inherit; }
        .st-input:focus { border-color:#6F3414; box-shadow:0 0 0 3px rgba(111,52,20,0.08); background:#fff; }
        .st-input:disabled { background: #f4f0ec; color: #a09080; cursor: not-allowed; }
        .save-btn { padding:10px 20px; border-radius:12px; border:none; font-family:inherit; font-size:0.82rem; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:8px; transition:all 0.2s; }
        .save-btn.idle { background:linear-gradient(135deg,#3b1a08,#6F3414 60%); color:#fff; }
        .save-btn.idle:hover { transform:translateY(-1px); opacity:0.9; }
        .save-btn.success { background:#059669; color:#fff; }
        .pwd-btn { width:100%; padding:10px; border-radius:12px; border:none; font-family:inherit; font-size:0.8rem; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:8px; transition:all 0.2s; }
        .pwd-btn.idle { background:#f5ede6; color:#6F3414; border:1.5px solid #e0c9b8; }
        .pwd-btn.idle:hover { background:#6F3414; color:#fff; }
        .pwd-btn.success { background:#059669; color:#fff; }
        .pwd-wrap { position:relative; } .pwd-wrap .st-input { padding-right:38px; }
        .pwd-eye { position:absolute; right:12px; top:50%; transform:translateY(-50%); background:none; border:none; cursor:pointer; color:#b09070; display:flex; }
        .status-row { display:flex; justify-content:space-between; align-items:center; background:#fdf9f6; border:1.5px solid #ede8e3; border-radius:14px; padding:12px 14px; }
        .toggle-track { width:44px; height:24px; border-radius:99px; transition:background 0.3s; position:relative; cursor:pointer; }
        .toggle-thumb { position:absolute; top:3px; width:18px; height:18px; background:#fff; border-radius:50%; box-shadow:0 1px 4px rgba(0,0,0,0.15); transition:left 0.25s cubic-bezier(.34,1.4,.64,1); }
        .spinner { width:12px; height:12px; border:2px solid rgba(255,255,255,0.3); border-top-color:#fff; border-radius:50%; animation:spin 0.6s linear infinite; display:inline-block; }
        @keyframes spin { to { transform:rotate(360deg); } }
      `}</style>

      <div className="st-wrap" style={{ display:"flex", flexDirection:"column", gap:"20px" }}>
        
        {/* Header */}
        <div className={`st-header fu ${visible?"show":""}`}>
          <h1 style={{ fontSize:"1.35rem", fontWeight:800, color:"#fff", margin:0 }}>Settings & Profile</h1>
          <p style={{ fontSize:"0.78rem", color:"rgba(255,255,255,0.6)", margin:"4px 0 0", fontWeight:500 }}>
            Kelola data operasional kedai roti serta rincian akun keanggotaan Anda.
          </p>
        </div>

        {/* Layout Grid */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"20px", alignItems:"start" }}>
          
          {/* Form Data Profil User */}
          <div className={`card fu d1 ${visible?"show":""}`} style={{ gridColumn:"span 2" }}>
            <div className="sec-label">
              <FiUser size={13} color="#6F3414" /> Personal Membership Profile
            </div>

            {/* Loyalty Info */}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", background:"#3b1a08", padding:"14px 18px", borderRadius:"14px", marginBottom:"20px", color:"#fff" }}>
              <div>
                <span style={{ fontSize:"0.6rem", textTransform:"uppercase", fontWeight:700, color:"#d1c5bb", display:"block" }}>Total Poin Dikumpulkan</span>
                <strong style={{ fontSize:"1.5rem", color: "#f59e0b", fontWeight:900 }}>{userProfile.total_points} <span style={{ fontSize:"0.8rem", fontWeight:500, color:"#fff" }}>Pts</span></strong>
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:"6px", background:"rgba(255,255,255,0.08)", padding:"6px 12px", borderRadius:"10px", fontSize:"0.75rem", fontWeight:800, border:"1px solid rgba(255,255,255,0.15)", textTransform:"uppercase", color:"#fbbf24" }}>
                <FiAward size={13} /> {userProfile.membership_tier} Tier
              </div>
            </div>

            {/* Input Fields */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"14px", marginBottom:"20px" }}>
              <div>
                <label className="st-label">Nama Lengkap</label>
                <input 
                  className="st-input" 
                  type="text" 
                  value={userProfile.name} 
                  onChange={(e) => setUserProfile({ ...userProfile, name: e.target.value })}
                  placeholder="Nama Lengkap"
                />
              </div>
              <div>
                <label className="st-label">Nomor Telepon</label>
                <input 
                  className="st-input" 
                  type="tel" 
                  value={userProfile.phone} 
                  onChange={(e) => setUserProfile({ ...userProfile, phone: e.target.value })}
                  placeholder="Contoh: 0812345678"
                />
              </div>
              <div>
                <label className="st-label">Tanggal Lahir</label>
                <input 
                  className="st-input" 
                  type="date" 
                  value={userProfile.birth_date || ""} 
                  onChange={(e) => setUserProfile({ ...userProfile, birth_date: e.target.value })}
                />
              </div>
              <div>
                <label className="st-label">Alamat Email (Akun)</label>
                <input 
                  className="st-input" 
                  type="email" 
                  value={userProfile.email} 
                  disabled 
                  style={{ cursor: "not-allowed", background: "#f4f0ec", color: "#a09080" }}
                  title="Email akun utama terkunci untuk autentikasi sistem"
                />
              </div>
            </div>

            <div style={{ display:"flex", justifyContent:"flex-end" }}>
              <button
                className={`save-btn ${saved ? "success" : saving ? "idle" : "idle"}`}
                onClick={handleSaveUserProfile}
                disabled={saving}
              >
                {saving ? <><span className="spinner"/> Saving...</> :
                 saved  ? <><FiCheck size={13}/> Berhasil Diperbarui!</> :
                          <><FiSave size={13}/> Simpan Data Diri</>}
              </button>
            </div>
          </div>

          {/* Kolom Kanan */}
          <div style={{ display:"flex", flexDirection:"column", gap:"16px" }}>
            <div className={`card fu d2 ${visible?"show":""}`}>
              <div className="sec-label" style={{ marginBottom:"12px" }}>Store Operational Status</div>
              <div className="status-row">
                <div>
                  <p style={{ fontSize:"0.8rem", fontWeight:700, color:"#3b1a08", margin:0 }}>Terima Pesanan</p>
                  <p style={{ fontSize:"0.68rem", color:"#b09070", margin:"2px 0 0" }}>Buka tutup registrasi kasir</p>
                </div>
                <div
                  className="toggle-track"
                  style={{ background: isOpen ? "linear-gradient(135deg,#059669,#10b981)" : "#d1c5bb" }}
                  onClick={() => handleToggleStoreStatus(!isOpen)}
                >
                  <div className="toggle-thumb" style={{ left: isOpen ? "23px" : "3px" }} />
                </div>
              </div>
              <p style={{ fontSize:"0.68rem", fontWeight:700, color: isOpen ? "#059669" : "#ba2525", marginTop:"10px", textAlign:"center" }}>
                {isOpen ? "🟢 Kedai Sedang Menerima Orderan" : "🔴 Kedai Sedang Tutup Sesi"}
              </p>
            </div>

            <div className={`card fu d3 ${visible?"show":""}`}>
              <div className="sec-label">
                <FiLock size={12} color="#6F3414" /> Ganti Password Akun
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:"10px", marginBottom:"14px" }}>
                <div className="pwd-wrap">
                  <input 
                    className="st-input" 
                    type={showNew ? "text" : "password"} 
                    placeholder="Sandi Baru Minimal 6 Karakter" 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <button className="pwd-eye" onClick={() => setShowNew(!showNew)}>
                    {showNew ? <FiEyeOff size={14}/> : <FiEye size={14}/>}
                  </button>
                </div>
              </div>
              <button
                className={`pwd-btn ${updatedPwd ? "success" : updatingPwd ? "idle" : "idle"}`}
                onClick={handleUpdatePassword}
                disabled={updatingPwd}
              >
                {updatingPwd ? <><span className="spinner"/> Updating...</> :
                 updatedPwd  ? <><FiCheck size={13}/> Sandi Diperbarui!</> :
                               <><FiLock size={13}/> Update Password</>}
              </button>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
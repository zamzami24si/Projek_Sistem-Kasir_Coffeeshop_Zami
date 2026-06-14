import React, { useState, useEffect } from "react";
import { supabase } from "../../lib/supabaseClient";
import * as FiIcons from "react-icons/fi";

export default function UserManagement() {
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all"); 
  const [isSubmitLoading, setIsSubmitLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  // State Form Tambah Akun Baru
  const [formAccount, setFormAccount] = useState({
    username: "",
    name: "",
    password: "",
    role: "user" 
  });

  useEffect(() => {
    const local = localStorage.getItem("user");
    if (local) {
      try {
        setCurrentUser(JSON.parse(local));
      } catch (e) {
        setCurrentUser({ name: local, username: local });
      }
    }
    fetchUsers();
  }, []);

  // Fetch semua user dari database Supabase (Menggunakan tabel profiles)
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("profiles") 
        .select("*");

      if (error) throw error;
      
      console.log("Data user mentah dari tabel profiles Supabase:", data);
      setUsersList(data || []);
    } catch (err) {
      console.error("Gagal mengambil data pengguna:", err.message);
      alert("Koneksi Supabase Gagal: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Proses Pendaftaran Akun Baru (Dua Aksi: Registrasi Auth + Input Profil)
  const handleCreateAccount = async (e) => {
    e.preventDefault();
    if (!formAccount.username || !formAccount.name || !formAccount.password) {
      alert("Semua field formulir wajib diisi!");
      return;
    }

    setIsSubmitLoading(true);
    const cleanUsername = formAccount.username.trim().toLowerCase();
    
    // Membuat format email tiruan otomatis berbasis username agar bisa didaftarkan ke Supabase Auth
    const dummyEmail = `${cleanUsername}@gudang.local`;

    try {
      // AKSI 1: Daftarkan akun ke sistem Autentikasi Supabase (auth.users)
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: dummyEmail,
        password: formAccount.password,
        options: {
          data: { display_name: formAccount.name.trim() }
        }
      });

      if (authError) throw authError;

      // Ambil ID Unik (UUID) hasil generate otomatis dari Supabase Auth
      const userUUID = authData.user?.id;

      if (!userUUID) {
        throw new Error("Gagal mendapatkan kode UUID pengguna dari sistem otentikasi.");
      }

      // AKSI 2: Masukkan detail profil & hak akses ke tabel publik (profiles) menggunakan UUID yang sama
      const { error: profileError } = await supabase
        .from("profiles")
        .insert([
          {
            id: userUUID, // Sinkronisasi ID penting agar akun bisa mengenali role saat login
            username: cleanUsername,
            name: formAccount.name.trim(),
            password: formAccount.password, 
            role: formAccount.role,
            created_at: new Date().toISOString()
          }
        ]);

      if (profileError) throw profileError;

      alert(`Sukses mendaftarkan akun baru!\nUsername Login: ${cleanUsername}\nEmail Sistem: ${dummyEmail}\nHak Akses: ${formAccount.role}`);
      setIsModalOpen(false);
      setFormAccount({ username: "", name: "", password: "", role: "user" });
      fetchUsers(); 
    } catch (err) {
      alert("Gagal menambahkan akun: " + err.message);
    } finally {
      setIsSubmitLoading(false);
    }
  };

  const handleDeleteAccount = async (targetUser) => {
    const targetName = (targetUser.name || targetUser.Name)?.toLowerCase().trim();
    const targetUsername = (targetUser.username || targetUser.Username)?.toLowerCase().trim();
    
    const myName = currentUser?.name?.toLowerCase().trim();
    const myUsername = currentUser?.username?.toLowerCase().trim();

    if ((targetUsername && targetUsername === myUsername) || (targetName && targetName === myName)) {
      alert("🔒 Akses Ditolak: Anda tidak dapat menghapus akun Anda sendiri.");
      return;
    }

    const currentNameDisplay = targetUser.name || targetUser.Name || "User";
    const currentRoleDisplay = targetUser.role || targetUser.Role || "user";
    const konfirmasi = window.confirm(`Apakah Anda yakin ingin menghapus akun "${currentNameDisplay}" (${currentRoleDisplay}) secara permanen?`);
    if (!konfirmasi) return;

    try {
      const { error } = await supabase
        .from("profiles")
        .delete()
        .eq("id", targetUser.id);

      if (error) throw error;

      alert("Akun berhasil dihapus dari sistem.");
      fetchUsers(); 
    } catch (err) {
      alert("Gagal menghapus akun: " + err.message);
    }
  };

  // Fungsi pembaca Role universal yang aman dari perbedaan penulisan huruf besar/kecil di DB
  const getRoleSafe = (u) => {
    const roleValue = u.role || u.Role || u.ROLE || "";
    return roleValue.toString().toLowerCase().trim();
  };

  // Filter Tab Akun
  const filteredUsers = usersList.filter(u => {
    if (activeTab === "all") return true;
    return getRoleSafe(u) === activeTab.toLowerCase();
  });

  // Perhitungan Statistik
  const countSuperadmin = usersList.filter(u => getRoleSafe(u) === "superadmin").length;
  const countAdmin = usersList.filter(u => getRoleSafe(u) === "admin").length;
  const countRegularUser = usersList.filter(u => getRoleSafe(u) === "user").length;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-stone-500 font-bold gap-2">
        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-amber-800"></div>
        <p>Menyelaraskan otentikasi hak akses manajemen akun...</p>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght=700;900&display=swap');
        @keyframes modalIn { from { opacity:0; transform:scale(0.95); } to { opacity:1; transform:scale(1); } }
        .modal-animate { animation: modalIn 0.2s ease-out both; }
      `}</style>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <div className="w-1.5 h-8 rounded-full" style={{ background: "linear-gradient(to bottom,#7c3510,#d97706)" }} />
              <h1 className="text-3xl font-black tracking-tight" style={{ fontFamily: "'Playfair Display', serif", color: "#3d1a08" }}>Account Management</h1>
            </div>
            <p className="pl-4 text-sm text-stone-500">Kendali penuh pembagian divisi, registrasi, dan pencabutan hak akses sistem.</p>
          </div>

          <div className="flex gap-2 w-full sm:w-auto">
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-4 py-2 bg-gradient-to-r from-amber-800 to-amber-700 text-white rounded-xl text-xs font-black flex items-center gap-2 hover:opacity-95 shadow-sm transition-all cursor-pointer"
            >
              {FiIcons.FiUserPlus && <FiIcons.FiUserPlus size={14} />} Tambah Akun Baru
            </button>
            <button
              onClick={fetchUsers}
              className="p-2 bg-white border border-stone-200 rounded-xl text-stone-600 text-xs font-bold hover:bg-stone-50 transition-all flex items-center gap-2 shadow-sm cursor-pointer"
            >
              {FiIcons.FiRefreshCw && <FiIcons.FiRefreshCw size={13} />} Refresh
            </button>
          </div>
        </div>

        {/* Statistik Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {[
            { label: "Total Pengguna", val: usersList.length, color: "#3d1a08", icon: FiIcons.FiUsers ? <FiIcons.FiUsers /> : null },
            { label: "Superadmin", val: countSuperadmin, color: "#dc2626", icon: FiIcons.FiShield ? <FiIcons.FiShield /> : null },
            { label: "Admin Divisi", val: countAdmin, color: "#d97706", icon: FiIcons.FiUser ? <FiIcons.FiUser /> : null },
            { label: "User Biasa", val: countRegularUser, color: "#2563eb", icon: FiIcons.FiUser ? <FiIcons.FiUser /> : null },
          ].map((stat, idx) => (
            <div key={idx} className="bg-white p-4 rounded-2xl border border-stone-200 flex items-center justify-between" style={{ boxShadow: "0 2px 10px rgba(0,0,0,0.02)" }}>
              <div>
                <p className="text-xs font-bold text-stone-400">{stat.label}</p>
                <p className="text-2xl font-black mt-1" style={{ color: stat.color }}>{stat.val}</p>
              </div>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-stone-400 bg-stone-50 border border-stone-100">
                {stat.icon}
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5 border-b border-stone-200 pb-px overflow-x-auto">
          {[
            { id: "all", label: "Semua Akun" },
            { id: "superadmin", label: "👑 Superadmin" },
            { id: "admin", label: "⚡ Admin" },
            { id: "user", label: "👥 User Biasa" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="px-4 py-2.5 text-xs font-black transition-all border-b-2 whitespace-nowrap cursor-pointer"
              style={{
                borderColor: activeTab === tab.id ? "#7c3510" : "transparent",
                color: activeTab === tab.id ? "#7c3510" : "#a08875",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* List Pengguna */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredUsers.length === 0 ? (
            <div className="col-span-full bg-stone-50 py-12 rounded-2xl text-center border border-dashed border-stone-200">
              <p className="text-sm font-bold text-stone-400">Tidak ada data akun pada kategori ini.</p>
            </div>
          ) : (
            filteredUsers.map((user) => {
              const uNameLower = (user.username || user.Username)?.toLowerCase().trim();
              const uRealNameLower = (user.name || user.Name)?.toLowerCase().trim();
              const myNameLower = currentUser?.name?.toLowerCase().trim();
              const myUsernameLower = currentUser?.username?.toLowerCase().trim();

              const isMe = (uNameLower && uNameLower === myUsernameLower) || (uRealNameLower && uRealNameLower === myNameLower);
              const userRole = (user.role || user.Role || "user").toLowerCase();

              return (
                <div 
                  key={user.id} 
                  className="bg-white rounded-2xl p-5 border border-stone-200 flex flex-col justify-between relative overflow-hidden"
                  style={{ boxShadow: "0 3px 15px rgba(0,0,0,0.03)" }}
                >
                  {isMe && (
                    <div className="absolute top-0 right-0 bg-red-600 text-white text-[9px] font-black uppercase px-2.5 py-0.5 rounded-bl-xl shadow-sm">
                      Anda
                    </div>
                  )}

                  <div className="space-y-3">
                    <div>
                      <span 
                        className="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg"
                        style={{
                          background: userRole === "superadmin" ? "#fee2e2" : userRole === "admin" ? "#fef3c7" : "#dbeafe",
                          color: userRole === "superadmin" ? "#dc2626" : userRole === "admin" ? "#b45309" : "#1e40af"
                        }}
                      >
                        {user.role || user.Role}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-black text-stone-800">{user.name || user.Name}</h3>
                      <p className="text-xs font-medium text-stone-400 mt-0.5">ID Log: @{user.username || user.Username}</p>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-stone-100 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-stone-400">Sandi terpantau aman</span>
                    {isMe ? (
                      <button disabled className="text-stone-300 cursor-not-allowed text-xs font-bold flex items-center gap-1 opacity-60">
                        {FiIcons.FiTrash2 && <FiIcons.FiTrash2 size={13} />} Dikunci
                      </button>
                    ) : (
                      <button
                        onClick={() => handleDeleteAccount(user)}
                        className="text-red-600 hover:text-red-700 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        {FiIcons.FiTrash2 && <FiIcons.FiTrash2 size={13} />} Hapus Akun
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* MODAL FORM TAMBAH AKUN */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden border border-stone-200 shadow-2xl modal-animate">
            <div className="px-6 py-4 bg-stone-50 border-b border-stone-100 flex items-center justify-between">
              <h2 className="font-black text-stone-800 text-sm flex items-center gap-2">
                {FiIcons.FiUserPlus && <FiIcons.FiUserPlus className="text-amber-700" />} Registrasi Akun Pengguna Baru
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-stone-400 hover:text-stone-600 p-1 rounded-lg cursor-pointer">
                {FiIcons.FiX && <FiIcons.FiX size={16} />}
              </button>
            </div>

            <form onSubmit={handleCreateAccount}>
              <div className="p-6 space-y-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-black text-stone-500 uppercase">Nama Lengkap Pengguna</label>
                  <input 
                    type="text" required placeholder="Contoh: Zami Owner"
                    value={formAccount.name}
                    onChange={e => setFormAccount({ ...formAccount, name: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl bg-stone-50 focus:bg-white focus:border-amber-700 outline-none transition-all font-medium text-stone-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-black text-stone-500 uppercase">Username / ID Login</label>
                  <input 
                    type="text" required placeholder="Contoh: zamiowner"
                    value={formAccount.username}
                    onChange={e => setFormAccount({ ...formAccount, username: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl bg-stone-50 focus:bg-white focus:border-amber-700 outline-none transition-all font-medium text-stone-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-black text-stone-500 uppercase">Kata Sandi (Password)</label>
                  <input 
                    type="password" required placeholder="Masukkan sandi..."
                    value={formAccount.password}
                    onChange={e => setFormAccount({ ...formAccount, password: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl bg-stone-50 focus:bg-white focus:border-amber-700 outline-none transition-all font-medium text-stone-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-black text-stone-500 uppercase">Tingkatan Hak Akses (Role)</label>
                  <select
                    value={formAccount.role}
                    onChange={e => setFormAccount({ ...formAccount, role: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl bg-stone-50 focus:bg-white focus:border-amber-700 outline-none transition-all font-bold text-stone-700"
                  >
                    <option value="user">User / Staff Biasa (Hanya View)</option>
                    <option value="admin">Admin Logistik (Bisa Edit Plus/Minus)</option>
                    <option value="superadmin">👑 Superadmin (Akses Mutlak Penuh)</option>
                  </select>
                </div>
              </div>

              <div className="px-6 py-4 bg-stone-50 border-t border-stone-100 flex justify-end gap-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-white border border-stone-200 text-stone-700 font-bold text-xs rounded-xl hover:bg-stone-100 transition-all cursor-pointer">Batal</button>
                <button type="submit" disabled={isSubmitLoading} className="px-4 py-2 bg-gradient-to-r from-amber-800 to-amber-700 text-white font-black text-xs rounded-xl hover:opacity-95 transition-all shadow-sm flex items-center gap-1 cursor-pointer">
                  {FiIcons.FiSave && <FiIcons.FiSave />} {isSubmitLoading ? "Mendaftarkan..." : "Daftarkan Akun"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
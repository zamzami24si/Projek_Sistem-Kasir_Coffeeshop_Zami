import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";
import { FiMail, FiLock, FiAlertCircle, FiArrowRight, FiCoffee } from "react-icons/fi";

export default function Login() {
  const navigate = useNavigate();
  const [dataForm, setDataForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: dataForm.email,
        password: dataForm.password,
      });

      if (authError) throw authError;

      if (authData?.user) {
        const { data: profileData, error: profileError } = await supabase
          .from("profiles")
          .select("name, email, role, membership_tier, total_points")
          .eq("id", authData.user.id)
          .single();

        if (profileError) throw profileError;

        localStorage.setItem("token", authData.session.access_token);
        localStorage.setItem("user", JSON.stringify({ id: authData.user.id, ...profileData }));

        setTimeout(() => {
          setLoading(false);
          navigate("/dashboard", { replace: true });
        }, 800);
      }
    } catch (err) {
      setLoading(false);
      setError(err.message || "Email atau Password salah! Periksa kembali akun Anda.");
    }
  };

  return (
    <div className="min-h-screen w-full flex font-sans bg-white selection:bg-amber-200">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;900&display=swap');
        .font-serif { font-family: 'Playfair Display', Georgia, serif; }
        
        .spinner {
          width: 18px; height: 18px;
          border: 3px solid rgba(255,255,255,0.3);
          border-radius: 50%;
          border-top-color: #fff;
          animation: spin 0.8s ease-in-out infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      {/* ─── BAGIAN KIRI: Video Latar Estetik ─── */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-stone-900 overflow-hidden">
        
        <video 
          autoPlay 
          loop 
          muted 
          playsInline 
          poster="https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=1600&auto=format&fit=crop"
          /* Menghapus opacity dan blend mode agar video tampil terang dan jelas */
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src="/kopi-bg.mp4" type="video/mp4" />
          <source src="https://assets.mixkit.co/videos/preview/mixkit-pouring-coffee-into-a-cup-from-a-coffee-machine-41768-large.mp4" type="video/mp4" />
          Browser Anda tidak mendukung tag video.
        </video>
        
        {/* Overlay gradien diubah: Hanya gelap di bagian bawah untuk teks, transparan di atas */}
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/30 to-transparent" />
        
        <div className="absolute bottom-0 left-0 p-16 w-full z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-amber-300 text-xs font-bold tracking-widest uppercase mb-6 shadow-lg">
            <FiCoffee size={14} /> Kawan Coffee
          </div>
          <h2 className="font-serif text-5xl font-black text-white leading-tight mb-4 drop-shadow-lg">
            Menyeduh inspirasi,<br />
            <span className="text-amber-400 italic">Satu cangkir</span> setiap harinya.
          </h2>
          <p className="text-stone-200 text-lg max-w-md font-medium drop-shadow-md">
            Masuk ke portal Anda untuk mulai memesan menu favorit atau mengelola operasional kedai.
          </p>
        </div>
      </div>

      {/* ─── BAGIAN KANAN: Form Login ─── */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-24 bg-stone-50">
        <div className="w-full max-w-md animate-[fadeIn_0.5s_ease-out]">
          
          <div className="text-center mb-10">
            <Link to="/" className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 text-white shadow-lg shadow-amber-500/30 mb-6 hover:-translate-y-1 transition-transform">
              <FiCoffee size={28} />
            </Link>
            <h1 className="font-serif text-3xl font-black text-stone-900 mb-2">Selamat Datang Kembali</h1>
            <p className="text-stone-500 font-medium">Masukkan email dan password Anda untuk masuk.</p>
          </div>

          {error && (
            <div className="flex items-start gap-3 p-4 mb-6 text-sm font-semibold text-red-800 bg-red-50 border border-red-200 rounded-xl">
              <FiAlertCircle className="shrink-0 text-red-600 mt-0.5" size={18} />
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-600 uppercase tracking-wider">Alamat Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400">
                  <FiMail size={18} />
                </div>
                <input
                  type="email"
                  required
                  value={dataForm.email}
                  onChange={(e) => setDataForm({ ...dataForm, email: e.target.value })}
                  placeholder="nama@email.com"
                  className="w-full pl-11 pr-4 py-3.5 bg-white border border-stone-200 rounded-xl text-sm font-medium text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all shadow-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-stone-600 uppercase tracking-wider">Password</label>
                <Link to="/forgot" className="text-xs font-bold text-amber-600 hover:text-amber-700 transition-colors">
                  Lupa Password?
                </Link>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400">
                  <FiLock size={18} />
                </div>
                <input
                  type="password"
                  required
                  value={dataForm.password}
                  onChange={(e) => setDataForm({ ...dataForm, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3.5 bg-white border border-stone-200 rounded-xl text-sm font-medium text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all shadow-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 mt-4 text-sm font-bold text-white bg-stone-900 hover:bg-stone-800 rounded-xl transition-all shadow-lg shadow-stone-900/20 disabled:opacity-70 disabled:cursor-not-allowed group"
            >
              {loading ? (
                <>
                  <div className="spinner"></div>
                  Memproses...
                </>
              ) : (
                <>
                  Masuk ke Sistem
                  <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center text-sm font-medium text-stone-500">
            Belum punya akun?{" "}
            <Link to="/register" className="font-bold text-amber-600 hover:text-amber-700 hover:underline underline-offset-4 transition-all">
              Daftar Sekarang
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FiAlertCircle, FiEye, FiEyeOff, FiCoffee, FiUser, FiLock } from "react-icons/fi";

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [dataForm, setDataForm] = useState({ email: "", password: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDataForm({ ...dataForm, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const EMAIL_YANG_DIINGINKAN = "admin@kedaikopi.com";
    const PASSWORD_YANG_DIINGINKAN = "kopi123";

    // Simulasi loading sedikit lebih panjang (1.2 detik) untuk mengamankan siklus hidup DOM
    setTimeout(() => {
      if (dataForm.email === EMAIL_YANG_DIINGINKAN && dataForm.password === PASSWORD_YANG_DIINGINKAN) {
        
        // 1. Amankan penyimpanan token/session agar Auth Guard tidak bingung
        localStorage.setItem("token", "dummy-session-coffee-hq-9988");
        localStorage.setItem("user", JSON.stringify({ email: dataForm.email, role: "admin" }));

        // 2. Navigasi dijalankan tepat setelah state loading selesai dibersihkan
        setLoading(false);
        
        // Jeda mikro tambahan (100ms) untuk memberi waktu ekstensi browser menutup channelnya secara rapi
        setTimeout(() => {
          navigate("/dashboard", { replace: true });
        }, 100);

      } else {
        setLoading(false);
        setError("Email atau Password salah! Periksa kembali akun Anda.");
      }
    }, 1200); 
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap');

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes logoFloat {
          0%,100% { transform: translateY(0) rotate(0deg); }
          50%      { transform: translateY(-4px) rotate(-8deg); }
        }
        @keyframes goldShimmer {
          from { background-position: 0% center; }
          to   { background-position: 200% center; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes blobDrift {
          0%,100% { transform: translate(0,0) scale(1); }
          50%      { transform: translate(20px,-15px) scale(1.08); }
        }
        @keyframes shake {
          0%,100% { transform: translateX(0); }
          20%      { transform: translateX(-6px); }
          40%      { transform: translateX(6px); }
          60%      { transform: translateX(-4px); }
          80%      { transform: translateX(4px); }
        }

        .auth-root {
          font-family: 'Plus Jakarta Sans', sans-serif;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(145deg, #1e0c03 0%, #3d1a08 40%, #5c2508 70%, #7c3510 100%);
          position: relative;
          overflow: hidden;
          padding: 24px;
        }

        .auth-blob {
          position: absolute; border-radius: 50%; pointer-events: none;
        }
        .auth-blob-1 {
          width: 420px; height: 420px;
          top: -120px; right: -100px;
          background: radial-gradient(circle, rgba(245,158,11,0.15) 0%, transparent 70%);
          animation: blobDrift 8s ease-in-out infinite;
        }
        .auth-blob-2 {
          width: 350px; height: 350px;
          bottom: -80px; left: -80px;
          background: radial-gradient(circle, rgba(180,70,15,0.2) 0%, transparent 70%);
          animation: blobDrift 10s ease-in-out infinite reverse;
        }
        .auth-blob-3 {
          width: 200px; height: 200px;
          top: 40%; left: 20%;
          background: radial-gradient(circle, rgba(245,158,11,0.07) 0%, transparent 70%);
          animation: blobDrift 6s ease-in-out infinite 2s;
        }
        .auth-noise {
          position: absolute; inset: 0; pointer-events: none;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
          background-size: 180px; opacity: 0.5;
        }

        .auth-card {
          position: relative; z-index: 1;
          width: 100%; max-width: 400px;
          background: rgba(255,255,255,0.97);
          border-radius: 28px;
          padding: 36px 32px;
          box-shadow: 0 32px 80px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.1);
          animation: fadeUp 0.6s cubic-bezier(.34,1.1,.64,1) both;
        }

        .auth-logo {
          display: flex; flex-direction: column; align-items: center; gap: 10px;
          margin-bottom: 28px;
        }
        .auth-logo-icon {
          width: 52px; height: 52px; border-radius: 18px;
          background: linear-gradient(135deg, #f59e0b, #d97706);
          box-shadow: 0 6px 20px rgba(245,158,11,0.4);
          display: flex; align-items: center; justify-content: center;
          animation: logoFloat 3.8s ease-in-out infinite;
        }
        .auth-logo-name {
          font-size: 1.05rem; font-weight: 900; letter-spacing: -0.01em;
          background: linear-gradient(135deg, #3b1a08, #6F3414);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
          text-align: center;
        }
        .auth-logo-sub { font-size: 0.72rem; font-weight: 600; color: #b09070; letter-spacing: 0.05em; text-transform: uppercase; }

        .auth-title { font-size: 1.35rem; font-weight: 900; color: #1a0a03; letter-spacing: -0.02em; margin: 0 0 4px; text-align: center; }
        .auth-sub   { font-size: 0.78rem; font-weight: 500; color: #b09070; text-align: center; margin: 0 0 24px; }

        .auth-div { height: 1.5px; background: linear-gradient(90deg, transparent, #ede8e3, transparent); margin-bottom: 24px; }

        .auth-error {
          display: flex; align-items: flex-start; gap: 10px;
          background: linear-gradient(135deg, #fff1f1, #ffe4e4);
          border: 1.5px solid #fca5a5; border-radius: 14px;
          padding: 12px 14px; margin-bottom: 18px;
          font-size: 0.78rem; font-weight: 600; color: #991b1b;
          animation: shake 0.4s ease;
        }

        .auth-field { margin-bottom: 14px; }
        .auth-label { font-size: 0.67rem; font-weight: 800; letter-spacing: 0.09em; text-transform: uppercase; color: #9a7860; display: block; margin-bottom: 6px; }
        .auth-input-wrap { position: relative; }
        .auth-input-icon { position: absolute; left: 13px; top: 50%; transform: translateY(-50%); color: #c4a882; pointer-events: none; }
        .auth-input {
          width: 100%; padding: 11px 14px 11px 38px;
          border: 1.5px solid #e8dfd7; border-radius: 13px;
          background: #fdf9f6; font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 0.83rem; color: #3b1a08; outline: none;
          transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
        }
        .auth-input::placeholder { color: #c9b09a; }
        .auth-input:focus { border-color: #6F3414; box-shadow: 0 0 0 3px rgba(111,52,20,0.1); background: #fff; }
        .auth-eye { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: #c4a882; padding: 0; display: flex; transition: color 0.2s; }
        .auth-eye:hover { color: #6F3414; }

        .auth-btn {
          width: 100%; padding: 13px;
          border-radius: 14px; border: none;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 0.88rem; font-weight: 800; color: #fff;
          background: linear-gradient(135deg, #3b1a08 0%, #6F3414 60%, #a0522d 100%);
          box-shadow: 0 6px 22px rgba(111,52,20,0.38);
          cursor: pointer; margin-top: 6px;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
          position: relative; overflow: hidden;
        }
        .auth-btn:hover:not(:disabled) { opacity: 0.88; transform: translateY(-2px); box-shadow: 0 10px 28px rgba(111,52,20,0.42); }
        .auth-btn:active:not(:disabled) { transform: translateY(0); }
        .auth-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .auth-spinner { width: 15px; height: 15px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; display: inline-block; }

        .auth-footer { text-align: center; margin-top: 20px; font-size: 0.76rem; color: #b09070; font-weight: 500; }
        .auth-footer a { color: #6F3414; font-weight: 800; text-decoration: none; }
        .auth-footer a:hover { text-decoration: underline; }

        .auth-hint {
          background: linear-gradient(135deg, #fdf5ef, #fde8cc);
          border: 1px solid #f0d5b0; border-radius: 12px;
          padding: 10px 14px; margin-top: 14px;
          font-size: 0.7rem; color: #9a6030; font-weight: 600;
          display: flex; align-items: center; gap: 6px;
        }
      `}</style>

      <div className="auth-root">
        <div className="auth-noise"/>
        <div className="auth-blob auth-blob-1"/><div className="auth-blob auth-blob-2"/><div className="auth-blob auth-blob-3"/>

        <div className="auth-card">

          {/* Logo */}
          <div className="auth-logo">
            <div className="auth-logo-icon"><FiCoffee size={24} color="#fff"/></div>
            <div>
              <p className="auth-logo-name">Coffee & Bakery HQ</p>
              <p className="auth-logo-sub">Management System</p>
            </div>
          </div>

          <div className="auth-div"/>

          <h2 className="auth-title">Welcome Back 👋</h2>
          <p className="auth-sub">Masuk ke dashboard kedai kamu</p>

          {/* Error */}
          {error && (
            <div className="auth-error">
              <FiAlertCircle size={16} style={{flexShrink:0, marginTop:"1px"}}/>
              <span>{error}</span>
            </div>
          )}

          {/* PERBAIKAN: Ditambahkan autoComplete="off" pada core form agar ekstensi password manager tidak menginterupsi submit */}
          <form onSubmit={handleSubmit} style={{marginTop:"4px"}} autoComplete="off">
            <div className="auth-field">
              <label className="auth-label">Username / Email</label>
              <div className="auth-input-wrap">
                <FiUser size={14} className="auth-input-icon"/>
                <input className="auth-input" type="text" name="email" value={dataForm.email} onChange={handleChange} placeholder="contoh: admin@kedaikopi.com" autoComplete="username" required/>
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-label">Password</label>
              <div className="auth-input-wrap">
                <FiLock size={14} className="auth-input-icon"/>
                <input className="auth-input" type={showPwd?"text":"password"} name="password" value={dataForm.password} onChange={handleChange} placeholder="••••••••" autoComplete="current-password" style={{paddingRight:"38px"} } required/>
                <button type="button" className="auth-eye" onClick={()=>setShowPwd(!showPwd)}>
                  {showPwd ? <FiEyeOff size={14}/> : <FiEye size={14}/>}
                </button>
              </div>
            </div>

            <button type="submit" className="auth-btn" disabled={loading}>
              {loading ? <><span className="auth-spinner"/> Waking up the beans...</> : "☕ Start Shift"}
            </button>
          </form>

          <div className="auth-hint">
            💡 Demo: username <strong>admin@kedaikopi.com</strong> / password <strong>kopi123</strong>
          </div>

          <div className="auth-footer">
            Belum punya akun? <Link to="/register">Daftar sekarang</Link>
          </div>

        </div>
      </div>
    </>
  );
}
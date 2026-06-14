import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FiAlertCircle, FiEye, FiEyeOff, FiUser, FiLock, FiMail } from "react-icons/fi";
import { supabase } from "../../lib/supabaseClient";

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);

  const [dataForm, setDataForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDataForm({ ...dataForm, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (dataForm.password !== dataForm.confirmPassword) {
      setLoading(false);
      return setError("Konfirmasi password tidak cocok!");
    }

    try {
      // 1. Daftarkan user ke Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: dataForm.email,
        password: dataForm.password,
      });

      if (authError) throw authError;

      if (authData?.user) {
        // 2. Masukkan data profil tambahan ke tabel 'profiles'
        const { error: profileError } = await supabase
          .from("profiles")
          .insert([
            {
              id: authData.user.id,
              name: dataForm.name,
              email: dataForm.email,
              role: "user",
              membership_tier: "bronze",
              total_points: 0
            }
          ]);

        if (profileError) throw profileError;

        // 3. LOGIKA AUTO-LOGIN: Merakit sesi user lokal agar langsung terbaca sudah login
        const sessionUser = {
          id: authData.user.id,
          email: authData.user.email,
          name: dataForm.name,
          role: "user",
          membership_tier: "bronze",
          total_points: 0
        };

        // Menyimpan data ke localStorage komputer user
        localStorage.setItem("user", JSON.stringify(sessionUser));
        
        // Menyimpan token otentikasi Supabase jika dikembalikan langsung
        if (authData.session) {
          localStorage.setItem("supabase.auth.token", JSON.stringify(authData.session));
        }

        alert("Registrasi Berhasil! Selamat datang di Kawan Coffee.");
        
        // Alihkan langsung ke halaman utama, bukan ke halaman login lagi
        navigate("/"); 
        window.location.reload(); 
      }
    } catch (err) {
      setError(err.message || "Terjadi kesalahan saat mendaftar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

        .rg-screen {
          display: flex;
          align-items: stretch;
          min-height: 100vh;
          width: 100vw;
          position: fixed;
          top: 0; left: 0;
          font-family: 'Plus Jakarta Sans', sans-serif;
          background: #0d0905;
        }

        /* ── LEFT PANEL ── */
        .rg-left {
          flex: 1;
          position: relative;
          overflow: hidden;
          display: none;
        }
        @media (min-width: 900px) {
          .rg-left { display: block; }
        }

        .rg-bg-svg {
          position: absolute;
          inset: 0;
          width: 100%; height: 100%;
        }

        .rg-left-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to right, rgba(10,5,2,0.35) 0%, transparent 60%);
        }

        .rg-left-content {
          position: absolute;
          bottom: 0; left: 0; right: 0;
          padding: 3rem;
          background: linear-gradient(to top, rgba(10,5,2,0.9) 0%, rgba(10,5,2,0.5) 60%, transparent 100%);
        }

        .rg-left-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(245,158,11,0.18);
          border: 1px solid rgba(245,158,11,0.35);
          color: #fcd34d;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 1.8px;
          text-transform: uppercase;
          padding: 5px 13px;
          border-radius: 50px;
          margin-bottom: 1rem;
        }
        .rg-left-badge::before {
          content: '';
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #fbbf24;
          display: inline-block;
        }

        .rg-left-quote {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 28px;
          font-weight: 700;
          color: #fff;
          line-height: 1.35;
          margin: 0 0 1rem;
          max-width: 380px;
        }
        .rg-left-quote span { color: #fbbf24; }

        .rg-left-meta {
          font-size: 13px;
          color: rgba(255,255,255,0.5);
          margin: 0;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .rg-left-meta::before {
          content: '';
          display: inline-block;
          width: 24px; height: 1px;
          background: rgba(245,158,11,0.6);
        }

        /* ── RIGHT PANEL ── */
        .rg-right {
          width: 100%;
          max-width: 480px;
          background: #faf7f4;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 2.5rem 2.5rem;
          position: relative;
          overflow-y: auto;
        }
        @media (min-width: 900px) {
          .rg-right { border-left: 1px solid rgba(0,0,0,0.07); }
        }

        .rg-right-deco {
          position: absolute;
          top: -40px; right: -40px;
          width: 200px; height: 200px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(245,158,11,0.1) 0%, transparent 70%);
          pointer-events: none;
        }

        .rg-form-wrap {
          width: 100%;
          max-width: 360px;
        }

        .rg-brand-wrap {
          display: flex;
          align-items: center;
          gap: 14px;
          justify-content: center;
          margin-bottom: 1.25rem;
        }
        .rg-brand-icon-box {
          width: 64px; height: 64px;
          border-radius: 18px;
          background: #d97706;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 8px 24px rgba(217,119,6,0.35);
        }
        .rg-brand-text-main {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 24px; font-weight: 700;
          color: #1c0a02;
          line-height: 1.15;
        }
        .rg-brand-text-sub {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 24px; font-weight: 700;
          color: #d97706;
          line-height: 1.15;
        }

        .rg-subtitle {
          font-size: 13px;
          color: #a08878;
          text-align: center;
          margin: 0 0 1.5rem;
          line-height: 1.5;
        }

        .rg-divider {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 0 0 1.25rem;
        }
        .rg-divider-line { flex: 1; height: 1px; background: #e8e0d8; }
        .rg-divider-text {
          font-size: 11px;
          font-weight: 600;
          color: #b8a898;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .rg-label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          color: #6f3414;
          margin-bottom: 6px;
          letter-spacing: 0.8px;
          text-transform: uppercase;
        }
        .rg-input-wrap {
          position: relative;
          margin-bottom: 1rem;
        }
        .rg-input-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #b8a080;
          pointer-events: none;
        }
        .rg-input {
          width: 100%;
          padding: 13px 16px 13px 42px;
          border-radius: 12px;
          border: 1.5px solid #e8ddd4;
          background: #ffffff;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 14px;
          color: #1c0a02;
          transition: border-color 0.2s, box-shadow 0.2s;
          box-sizing: border-box;
        }
        .rg-input::placeholder { color: #c4b4a4; }
        .rg-input:focus {
          outline: none;
          border-color: #d97706;
          box-shadow: 0 0 0 4px rgba(217,119,6,0.1);
          background: #fff;
        }
        .rg-eye {
          position: absolute;
          right: 13px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          color: #b8a080;
          display: flex;
          align-items: center;
          padding: 0;
        }

        .rg-btn {
          width: 100%;
          padding: 15px;
          border-radius: 12px;
          background: linear-gradient(135deg, #3b1a08 0%, #92400e 60%, #d97706 100%);
          color: #fff;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 14px;
          font-weight: 700;
          border: none;
          cursor: pointer;
          margin-top: 6px;
          position: relative;
          overflow: hidden;
          transition: opacity 0.2s, transform 0.15s;
          letter-spacing: 0.3px;
          box-shadow: 0 4px 18px rgba(92,40,14,0.35);
        }
        .rg-btn:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
        .rg-btn:active { transform: scale(0.98); }
        .rg-btn:disabled { background: #d4c4b4; box-shadow: none; cursor: not-allowed; }

        .rg-btn-spinner {
          display: inline-block;
          width: 14px; height: 14px;
          border: 2px solid rgba(255,255,255,0.35);
          border-top-color: #fff;
          border-radius: 50%;
          animation: rgSpin 0.7s linear infinite;
          vertical-align: middle;
          margin-right: 8px;
        }
        @keyframes rgSpin { to { transform: rotate(360deg); } }

        .rg-error {
          background: #fef2f2;
          color: #b91c1c;
          font-size: 12px;
          font-weight: 600;
          padding: 11px 14px;
          border-radius: 10px;
          margin-bottom: 1rem;
          border: 1px solid #fca5a5;
          display: flex;
          align-items: flex-start;
          gap: 8px;
          line-height: 1.5;
        }

        .rg-footer {
          margin-top: 1.5rem;
          font-size: 13px;
          color: #a09080;
          text-align: center;
        }
        .rg-footer a {
          color: #d97706;
          text-decoration: none;
          font-weight: 700;
          margin-left: 4px;
          transition: color 0.2s;
        }
        .rg-footer a:hover { color: #92400e; }

        .rg-dots {
          position: absolute;
          bottom: 2rem; left: 2rem;
          display: grid;
          grid-template-columns: repeat(4, 6px);
          gap: 5px;
          opacity: 0.18;
        }
        .rg-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #92400e;
        }
      `}</style>

      <div className="rg-screen">
        {/* ── LEFT PANEL: SVG Background ── */}
        <div className="rg-left">
          <svg className="rg-bg-svg" viewBox="0 0 700 900" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
            <rect width="700" height="900" fill="#0d0905"/>
            <ellipse cx="180" cy="150" rx="260" ry="220" fill="#3d1a00" opacity="0.6"/>
            <ellipse cx="120" cy="80" rx="150" ry="120" fill="#6b3200" opacity="0.35"/>
            <defs>
              <pattern id="rg-bricks" x="0" y="0" width="60" height="30" patternUnits="userSpaceOnUse">
                <rect x="1" y="1" width="56" height="12" rx="1" fill="#a0522d" opacity="0.5"/>
                <rect x="31" y="16" width="56" height="12" rx="1" fill="#a0522d" opacity="0.5"/>
              </pattern>
            </defs>
            <rect x="0" y="0" width="700" height="900" fill="url(#rg-bricks)" opacity="0.04"/>
            <rect x="40" y="60" width="220" height="280" rx="4" fill="none" stroke="#5c3010" strokeWidth="8"/>
            <line x1="150" y1="60" x2="150" y2="340" stroke="#5c3010" strokeWidth="5"/>
            <line x1="40" y1="200" x2="260" y2="200" stroke="#5c3010" strokeWidth="5"/>
            <rect x="44" y="64" width="102" height="132" rx="2" fill="#c87941" opacity="0.15"/>
            <rect x="154" y="64" width="102" height="132" rx="2" fill="#c87941" opacity="0.18"/>
            <rect x="44" y="204" width="102" height="132" rx="2" fill="#c87941" opacity="0.10"/>
            <rect x="154" y="204" width="102" height="132" rx="2" fill="#c87941" opacity="0.12"/>
            <polygon points="40,60 260,60 400,400 -60,400" fill="#f59e0b" opacity="0.04"/>
            <line x1="350" y1="0" x2="350" y2="120" stroke="#3d2010" strokeWidth="3"/>
            <ellipse cx="350" cy="130" rx="24" ry="16" fill="#7c4a1a"/>
            <ellipse cx="350" cy="135" rx="20" ry="12" fill="#d97706" opacity="0.7"/>
            <ellipse cx="350" cy="132" rx="16" ry="8" fill="#fbbf24" opacity="0.5"/>
            <line x1="550" y1="0" x2="550" y2="90" stroke="#3d2010" strokeWidth="3"/>
            <ellipse cx="550" cy="100" rx="20" ry="13" fill="#7c4a1a"/>
            <ellipse cx="550" cy="104" rx="16" ry="10" fill="#d97706" opacity="0.6"/>
            <line x1="160" y1="0" x2="160" y2="80" stroke="#3d2010" strokeWidth="2"/>
            <ellipse cx="160" cy="88" rx="16" ry="11" fill="#7c4a1a"/>
            <ellipse cx="160" cy="92" rx="12" ry="8" fill="#d97706" opacity="0.5"/>
            <rect x="480" y="300" width="220" height="14" rx="3" fill="#5c3010"/>
            <rect x="490" y="314" width="200" height="280" rx="2" fill="#3d1a08"/>
            <rect x="510" y="270" width="20" height="28" rx="3" fill="#8b4513" opacity="0.8"/>
            <rect x="540" y="268" width="20" height="30" rx="3" fill="#8b4513" opacity="0.7"/>
            <rect x="570" y="272" width="18" height="26" rx="3" fill="#8b4513" opacity="0.75"/>
            <rect x="600" y="266" width="20" height="32" rx="3" fill="#7c3c10" opacity="0.7"/>
            <rect x="510" y="380" width="80" height="90" rx="6" fill="#2d1505"/>
            <rect x="516" y="386" width="68" height="50" rx="4" fill="#1a0a02"/>
            <circle cx="550" cy="411" r="18" fill="#0d0500"/>
            <circle cx="550" cy="411" r="12" fill="#1a0a02" stroke="#d97706" strokeWidth="1.5"/>
            <rect x="530" y="436" width="40" height="8" rx="2" fill="#3d1a08"/>
            <rect x="536" y="444" width="12" height="20" rx="1" fill="#2d1005"/>
            <rect x="552" y="444" width="12" height="20" rx="1" fill="#2d1005"/>
            <path d="M538 440 Q534 430 538 422" stroke="#a0a0a0" strokeWidth="1.5" fill="none" opacity="0.3" strokeLinecap="round"/>
            <path d="M550 438 Q546 428 550 420" stroke="#a0a0a0" strokeWidth="1.5" fill="none" opacity="0.25" strokeLinecap="round"/>
            <path d="M562 440 Q558 430 562 422" stroke="#a0a0a0" strokeWidth="1.5" fill="none" opacity="0.3" strokeLinecap="round"/>
            <ellipse cx="280" cy="760" rx="200" ry="28" fill="#2d1505" opacity="0.9"/>
            <rect x="200" y="600" width="160" height="164" rx="6" fill="#3d1a08"/>
            <rect x="196" y="596" width="168" height="14" rx="4" fill="#5c3010"/>
            <rect x="250" y="555" width="58" height="42" rx="5" fill="#fff" opacity="0.92"/>
            <rect x="254" y="559" width="50" height="34" rx="3" fill="#c8813a" opacity="0.25"/>
            <path d="M308 566 Q322 572 308 578" stroke="#d4c4b4" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
            <rect x="246" y="595" width="66" height="6" rx="2" fill="#e8ddd4" opacity="0.7"/>
            <ellipse cx="279" cy="576" rx="18" ry="12" fill="none" stroke="#fff" strokeWidth="1" opacity="0.4"/>
            <path d="M270 576 Q279 568 288 576 Q279 583 270 576" fill="#fff" opacity="0.15"/>
            <path d="M268 552 Q264 540 268 528" stroke="#d4d4d4" strokeWidth="1.5" fill="none" opacity="0.3" strokeLinecap="round"/>
            <path d="M279 550 Q275 538 279 526" stroke="#d4d4d4" strokeWidth="1.5" fill="none" opacity="0.25" strokeLinecap="round"/>
            <path d="M290 552 Q286 540 290 528" stroke="#d4d4d4" strokeWidth="1.5" fill="none" opacity="0.3" strokeLinecap="round"/>
            <rect x="340" y="565" width="60" height="80" rx="3" fill="#8b4513" opacity="0.7"/>
            <rect x="344" y="569" width="52" height="72" rx="2" fill="#7c3c10" opacity="0.5"/>
            <line x1="350" y1="580" x2="388" y2="580" stroke="#fff" strokeWidth="1" opacity="0.15"/>
            <line x1="350" y1="592" x2="388" y2="592" stroke="#fff" strokeWidth="1" opacity="0.15"/>
            <line x1="350" y1="604" x2="380" y2="604" stroke="#fff" strokeWidth="1" opacity="0.12"/>
            <rect x="610" y="700" width="30" height="80" rx="4" fill="#2d1505"/>
            <ellipse cx="610" cy="680" rx="45" ry="60" fill="#1a3d10" opacity="0.7"/>
            <ellipse cx="640" cy="700" rx="35" ry="45" fill="#1f4a14" opacity="0.6"/>
            <ellipse cx="625" cy="660" rx="30" ry="40" fill="#245218" opacity="0.5"/>
            <rect x="0" y="700" width="700" height="200" fill="#1a0a02" opacity="0.6"/>
            {[...Array(18)].map((_, i) => (
              <circle
                key={i}
                cx={50 + (i * 37) % 600}
                cy={100 + (i * 83) % 700}
                r={i % 3 === 0 ? 1.5 : 0.8}
                fill="#f59e0b"
                opacity={0.06 + (i % 4) * 0.03}
              />
            ))}
          </svg>

          <div className="rg-left-overlay" />

          <div className="rg-left-content">
            <div className="rg-left-badge">Kawan Coffee</div>
            <h2 className="rg-left-quote">
              Bergabunglah dan rasakan<br />
              <span>pengalaman kopi</span><br />
              yang tak terlupakan.
            </h2>
            <p className="rg-left-meta">Pekanbaru, Riau · Buka setiap hari 07.00 – 22.00</p>
          </div>
        </div>

        {/* ── RIGHT PANEL: Register Form ── */}
        <div className="rg-right">
          <div className="rg-right-deco" />

          <div className="rg-dots">
            {Array(16).fill(0).map((_, i) => <div key={i} className="rg-dot" />)}
          </div>

          <div className="rg-form-wrap">
            {/* Brand Logo */}
            <div className="rg-brand-wrap">
              <div className="rg-brand-icon-box">
                <svg width="36" height="36" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg" fill="none">
                  <path d="M13 9 Q11.5 6 13 3" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.85"/>
                  <path d="M18 8 Q16.5 5 18 2" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.85"/>
                  <path d="M23 9 Q21.5 6 23 3" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.85"/>
                  <path d="M8 13 L10 30 Q10 32 12 32 L24 32 Q26 32 26 30 L28 13 Z" fill="#fff"/>
                  <path d="M26 18 Q33 18 33 23 Q33 28 26 28" stroke="#fff" strokeWidth="2.8" strokeLinecap="round"/>
                  <ellipse cx="18" cy="33" rx="12" ry="2.5" fill="#fff" opacity="0.55"/>
                </svg>
              </div>
              <div>
                <div className="rg-brand-text-main">Coffee &amp;</div>
                <div className="rg-brand-text-sub">Client Portal</div>
              </div>
            </div>

            <p className="rg-subtitle">Daftar untuk menikmati sistem loyalitas eksklusif</p>

            <div className="rg-divider">
              <div className="rg-divider-line" />
              <span className="rg-divider-text">Daftar Akun</span>
              <div className="rg-divider-line" />
            </div>

            {/* Error Message */}
            {error && (
              <div className="rg-error">
                <FiAlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} autoComplete="off">
              <div>
                <label className="rg-label">Nama Lengkap</label>
                <div className="rg-input-wrap">
                  <FiUser size={15} className="rg-input-icon" />
                  <input
                    className="rg-input"
                    type="text"
                    name="name"
                    value={dataForm.name}
                    onChange={handleChange}
                    placeholder="Nama lengkap Anda"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="rg-label">Alamat Email</label>
                <div className="rg-input-wrap">
                  <FiMail size={15} className="rg-input-icon" />
                  <input
                    className="rg-input"
                    type="email"
                    name="email"
                    value={dataForm.email}
                    onChange={handleChange}
                    placeholder="anda@example.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="rg-label">Password</label>
                <div className="rg-input-wrap">
                  <FiLock size={15} className="rg-input-icon" />
                  <input
                    className="rg-input"
                    style={{ paddingRight: 42 }}
                    type={showPwd ? "text" : "password"}
                    name="password"
                    value={dataForm.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    required
                  />
                  <button type="button" className="rg-eye" onClick={() => setShowPwd(!showPwd)}>
                    {showPwd ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="rg-label">Konfirmasi Password</label>
                <div className="rg-input-wrap">
                  <FiLock size={15} className="rg-input-icon" />
                  <input
                    className="rg-input"
                    style={{ paddingRight: 42 }}
                    type={showConfirmPwd ? "text" : "password"}
                    name="confirmPassword"
                    value={dataForm.confirmPassword}
                    onChange={handleChange}
                    placeholder="••••••••"
                    required
                  />
                  <button type="button" className="rg-eye" onClick={() => setShowConfirmPwd(!showConfirmPwd)}>
                    {showConfirmPwd ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="rg-btn" disabled={loading}>
                {loading && <span className="rg-btn-spinner" />}
                {loading ? "Membuat Akun..." : "Buat Akun Sekarang"}
              </button>
            </form>

            <div className="rg-footer">
              Sudah punya akun?
              <Link to="/login" style={{ color: "#d97706", fontWeight: 700, marginLeft: 5, textDecoration: "none" }}>
                Masuk di Sini
              </Link>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}
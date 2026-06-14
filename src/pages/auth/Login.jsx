import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";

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
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

        .lx-screen {
          display: flex;
          align-items: stretch;
          min-height: 100vh;
          width: 100vw;
          position: fixed;
          top: 0; left: 0;
          font-family: 'Plus Jakarta Sans', sans-serif;
          background: #0d0905;
        }

        /* ── LEFT PANEL: photo background ── */
        .lx-left {
          flex: 1;
          position: relative;
          overflow: hidden;
          display: none;
        }
        @media (min-width: 900px) {
          .lx-left { display: block; }
        }

        .lx-bg-img {
          position: absolute;
          inset: 0;
          width: 100%; height: 100%;
          object-fit: cover;
          object-position: center;
          filter: brightness(0.55) saturate(0.9);
        }

        /* SVG illustration used as fallback / overlay art */
        .lx-bg-svg {
          position: absolute;
          inset: 0;
          width: 100%; height: 100%;
        }

        .lx-left-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to right,
            rgba(10,5,2,0.35) 0%,
            transparent 60%
          );
        }

        .lx-left-content {
          position: absolute;
          bottom: 0; left: 0; right: 0;
          padding: 3rem;
          background: linear-gradient(to top, rgba(10,5,2,0.9) 0%, rgba(10,5,2,0.5) 60%, transparent 100%);
        }

        .lx-left-badge {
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
        .lx-left-badge::before {
          content: '';
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #fbbf24;
          display: inline-block;
        }

        .lx-left-quote {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 28px;
          font-weight: 700;
          color: #fff;
          line-height: 1.35;
          margin: 0 0 1rem;
          max-width: 380px;
        }
        .lx-left-quote span { color: #fbbf24; }

        .lx-left-meta {
          font-size: 13px;
          color: rgba(255,255,255,0.5);
          margin: 0;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .lx-left-meta::before {
          content: '';
          display: inline-block;
          width: 24px; height: 1px;
          background: rgba(245,158,11,0.6);
        }

        /* ── RIGHT PANEL: form ── */
        .lx-right {
          width: 100%;
          max-width: 480px;
          background: #faf7f4;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 3rem 2.5rem;
          position: relative;
          overflow-y: auto;
        }
        @media (min-width: 900px) {
          .lx-right {
            border-left: 1px solid rgba(0,0,0,0.07);
          }
        }

        /* top decoration */
        .lx-right-deco {
          position: absolute;
          top: -40px; right: -40px;
          width: 200px; height: 200px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(245,158,11,0.1) 0%, transparent 70%);
          pointer-events: none;
        }

        .lx-form-wrap {
          width: 100%;
          max-width: 360px;
        }

        /* Brand */
        .lx-brand-wrap {
          display: flex;
          align-items: center;
          gap: 14px;
          justify-content: center;
          margin-bottom: 1.5rem;
        }
        .lx-brand-icon-box {
          width: 64px; height: 64px;
          border-radius: 18px;
          background: #d97706;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 8px 24px rgba(217,119,6,0.35);
        }
        .lx-brand-text-main {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 24px; font-weight: 700;
          color: #1c0a02;
          line-height: 1.15;
        }
        .lx-brand-text-sub {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 24px; font-weight: 700;
          color: #d97706;
          line-height: 1.15;
        }

        .lx-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 26px;
          font-weight: 700;
          color: #1c0a02;
          text-align: center;
          margin: 0 0 6px;
        }
        .lx-subtitle {
          font-size: 13px;
          color: #a08878;
          text-align: center;
          margin: 0 0 2rem;
          line-height: 1.5;
        }

        /* Divider */
        .lx-divider {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 0 0 1.5rem;
        }
        .lx-divider-line {
          flex: 1;
          height: 1px;
          background: #e8e0d8;
        }
        .lx-divider-text {
          font-size: 11px;
          font-weight: 600;
          color: #b8a898;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        /* Form elements */
        .lx-label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          color: #6f3414;
          margin-bottom: 7px;
          letter-spacing: 0.8px;
          text-transform: uppercase;
        }
        .lx-input-wrap {
          position: relative;
          margin-bottom: 1.25rem;
        }
        .lx-input-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #b8a080;
          font-size: 16px;
          pointer-events: none;
        }
        .lx-input {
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
        .lx-input::placeholder { color: #c4b4a4; }
        .lx-input:focus {
          outline: none;
          border-color: #d97706;
          box-shadow: 0 0 0 4px rgba(217,119,6,0.1);
          background: #fff;
        }

        /* Submit button */
        .lx-btn {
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
        .lx-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: rgba(255,255,255,0);
          transition: background 0.2s;
        }
        .lx-btn:hover::before { background: rgba(255,255,255,0.07); }
        .lx-btn:active { transform: scale(0.98); }
        .lx-btn:disabled {
          background: #d4c4b4;
          box-shadow: none;
          cursor: not-allowed;
        }

        /* Loading spinner inside button */
        .lx-btn-spinner {
          display: inline-block;
          width: 14px; height: 14px;
          border: 2px solid rgba(255,255,255,0.35);
          border-top-color: #fff;
          border-radius: 50%;
          animation: lxSpin 0.7s linear infinite;
          vertical-align: middle;
          margin-right: 8px;
        }
        @keyframes lxSpin { to { transform: rotate(360deg); } }

        /* Error */
        .lx-error {
          background: #fef2f2;
          color: #b91c1c;
          font-size: 12px;
          font-weight: 600;
          padding: 11px 14px;
          border-radius: 10px;
          margin-bottom: 1.25rem;
          border: 1px solid #fca5a5;
          display: flex;
          align-items: flex-start;
          gap: 8px;
          line-height: 1.5;
        }
        .lx-error i { font-size: 15px; flex-shrink: 0; margin-top: 1px; }

        /* Footer */
        .lx-footer {
          margin-top: 1.75rem;
          font-size: 13px;
          color: #a09080;
          text-align: center;
        }
        .lx-footer a {
          color: #d97706;
          text-decoration: none;
          font-weight: 700;
          margin-left: 4px;
          transition: color 0.2s;
        }
        .lx-footer a:hover { color: #92400e; }

        /* Decorative dots bottom-left of right panel */
        .lx-dots {
          position: absolute;
          bottom: 2rem; left: 2rem;
          display: grid;
          grid-template-columns: repeat(4, 6px);
          gap: 5px;
          opacity: 0.18;
        }
        .lx-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #92400e;
        }
      `}</style>

      <div className="lx-screen">

        {/* ── LEFT: Coffee Shop Illustration / Photo BG ── */}
        <div className="lx-left">
          {/* Illustrated SVG coffee shop scene as background art */}
          <svg className="lx-bg-svg" viewBox="0 0 700 900" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
            {/* Deep dark background */}
            <rect width="700" height="900" fill="#0d0905"/>

            {/* Warm ambient light from window top-left */}
            <ellipse cx="180" cy="150" rx="260" ry="220" fill="#3d1a00" opacity="0.6"/>
            <ellipse cx="120" cy="80" rx="150" ry="120" fill="#6b3200" opacity="0.35"/>

            {/* Back wall bricks texture suggestion */}
            <rect x="0" y="0" width="700" height="900" fill="url(#bricks)" opacity="0.04"/>
            <defs>
              <pattern id="bricks" x="0" y="0" width="60" height="30" patternUnits="userSpaceOnUse">
                <rect x="1" y="1" width="56" height="12" rx="1" fill="#a0522d" opacity="0.5"/>
                <rect x="31" y="16" width="56" height="12" rx="1" fill="#a0522d" opacity="0.5"/>
              </pattern>
            </defs>

            {/* Large window frame top-left */}
            <rect x="40" y="60" width="220" height="280" rx="4" fill="none" stroke="#5c3010" strokeWidth="8"/>
            <line x1="150" y1="60" x2="150" y2="340" stroke="#5c3010" strokeWidth="5"/>
            <line x1="40" y1="200" x2="260" y2="200" stroke="#5c3010" strokeWidth="5"/>
            {/* Window warm light fill */}
            <rect x="44" y="64" width="102" height="132" rx="2" fill="#c87941" opacity="0.15"/>
            <rect x="154" y="64" width="102" height="132" rx="2" fill="#c87941" opacity="0.18"/>
            <rect x="44" y="204" width="102" height="132" rx="2" fill="#c87941" opacity="0.10"/>
            <rect x="154" y="204" width="102" height="132" rx="2" fill="#c87941" opacity="0.12"/>

            {/* Light ray from window */}
            <polygon points="40,60 260,60 400,400 -60,400" fill="#f59e0b" opacity="0.04"/>

            {/* Hanging pendant lights */}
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

            {/* Counter / bar shelf at right */}
            <rect x="480" y="300" width="220" height="14" rx="3" fill="#5c3010"/>
            <rect x="490" y="314" width="200" height="280" rx="2" fill="#3d1a08"/>
            {/* shelf items — cups */}
            <rect x="510" y="270" width="20" height="28" rx="3" fill="#8b4513" opacity="0.8"/>
            <rect x="540" y="268" width="20" height="30" rx="3" fill="#8b4513" opacity="0.7"/>
            <rect x="570" y="272" width="18" height="26" rx="3" fill="#8b4513" opacity="0.75"/>
            <rect x="600" y="266" width="20" height="32" rx="3" fill="#7c3c10" opacity="0.7"/>

            {/* Coffee machine silhouette */}
            <rect x="510" y="380" width="80" height="90" rx="6" fill="#2d1505"/>
            <rect x="516" y="386" width="68" height="50" rx="4" fill="#1a0a02"/>
            <circle cx="550" cy="411" r="18" fill="#0d0500"/>
            <circle cx="550" cy="411" r="12" fill="#1a0a02" stroke="#d97706" strokeWidth="1.5"/>
            <rect x="530" y="436" width="40" height="8" rx="2" fill="#3d1a08"/>
            <rect x="536" y="444" width="12" height="20" rx="1" fill="#2d1005"/>
            <rect x="552" y="444" width="12" height="20" rx="1" fill="#2d1005"/>
            {/* steam wisps */}
            <path d="M538 440 Q534 430 538 422" stroke="#a0a0a0" strokeWidth="1.5" fill="none" opacity="0.3" strokeLinecap="round"/>
            <path d="M550 438 Q546 428 550 420" stroke="#a0a0a0" strokeWidth="1.5" fill="none" opacity="0.25" strokeLinecap="round"/>
            <path d="M562 440 Q558 430 562 422" stroke="#a0a0a0" strokeWidth="1.5" fill="none" opacity="0.3" strokeLinecap="round"/>

            {/* Table in foreground */}
            <ellipse cx="280" cy="760" rx="200" ry="28" fill="#2d1505" opacity="0.9"/>
            <rect x="200" y="600" width="160" height="164" rx="6" fill="#3d1a08"/>
            <rect x="196" y="596" width="168" height="14" rx="4" fill="#5c3010"/>

            {/* Coffee cup on table */}
            <rect x="250" y="555" width="58" height="42" rx="5" fill="#fff" opacity="0.92"/>
            <rect x="254" y="559" width="50" height="34" rx="3" fill="#c8813a" opacity="0.25"/>
            <path d="M308 566 Q322 572 308 578" stroke="#d4c4b4" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
            <rect x="246" y="595" width="66" height="6" rx="2" fill="#e8ddd4" opacity="0.7"/>
            {/* latte art suggestion */}
            <ellipse cx="279" cy="576" rx="18" ry="12" fill="none" stroke="#fff" strokeWidth="1" opacity="0.4"/>
            <path d="M270 576 Q279 568 288 576 Q279 583 270 576" fill="#fff" opacity="0.15"/>
            {/* steam */}
            <path d="M268 552 Q264 540 268 528" stroke="#d4d4d4" strokeWidth="1.5" fill="none" opacity="0.3" strokeLinecap="round"/>
            <path d="M279 550 Q275 538 279 526" stroke="#d4d4d4" strokeWidth="1.5" fill="none" opacity="0.25" strokeLinecap="round"/>
            <path d="M290 552 Q286 540 290 528" stroke="#d4d4d4" strokeWidth="1.5" fill="none" opacity="0.3" strokeLinecap="round"/>

            {/* Small notebook on table */}
            <rect x="340" y="565" width="60" height="80" rx="3" fill="#8b4513" opacity="0.7"/>
            <rect x="344" y="569" width="52" height="72" rx="2" fill="#7c3c10" opacity="0.5"/>
            <line x1="350" y1="580" x2="388" y2="580" stroke="#fff" strokeWidth="1" opacity="0.15"/>
            <line x1="350" y1="592" x2="388" y2="592" stroke="#fff" strokeWidth="1" opacity="0.15"/>
            <line x1="350" y1="604" x2="380" y2="604" stroke="#fff" strokeWidth="1" opacity="0.12"/>

            {/* Plant / greenery bottom right corner */}
            <rect x="610" y="700" width="30" height="80" rx="4" fill="#2d1505"/>
            <ellipse cx="610" cy="680" rx="45" ry="60" fill="#1a3d10" opacity="0.7"/>
            <ellipse cx="640" cy="700" rx="35" ry="45" fill="#1f4a14" opacity="0.6"/>
            <ellipse cx="625" cy="660" rx="30" ry="40" fill="#245218" opacity="0.5"/>

            {/* Warm floor gradient */}
            <rect x="0" y="700" width="700" height="200" fill="#1a0a02" opacity="0.6"/>

            {/* Atmospheric particle dots */}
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

          <div className="lx-left-overlay" />

          <div className="lx-left-content">
            <div className="lx-left-badge">Kawan Coffee</div>
            <h2 className="lx-left-quote">
              Setiap tegukan adalah<br />
              <span>cerita yang belum</span><br />
              selesai ditulis.
            </h2>
            <p className="lx-left-meta">Pekanbaru, Riau · Buka setiap hari 07.00 – 22.00</p>
          </div>
        </div>

        {/* ── RIGHT: Login Form ── */}
        <div className="lx-right">
          <div className="lx-right-deco" />

          {/* Decorative dots */}
          <div className="lx-dots">
            {Array(16).fill(0).map((_, i) => <div key={i} className="lx-dot" />)}
          </div>

          <div className="lx-form-wrap">

            {/* Brand */}
            <div className="lx-brand-wrap">
              <div className="lx-brand-icon-box">
                <svg width="36" height="36" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg" fill="none">
                  {/* steam lines */}
                  <path d="M13 9 Q11.5 6 13 3" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.85"/>
                  <path d="M18 8 Q16.5 5 18 2" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.85"/>
                  <path d="M23 9 Q21.5 6 23 3" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.85"/>
                  {/* cup body */}
                  <path d="M8 13 L10 30 Q10 32 12 32 L24 32 Q26 32 26 30 L28 13 Z" fill="#fff"/>
                  {/* handle */}
                  <path d="M26 18 Q33 18 33 23 Q33 28 26 28" stroke="#fff" strokeWidth="2.8" strokeLinecap="round"/>
                  {/* saucer */}
                  <ellipse cx="18" cy="33" rx="12" ry="2.5" fill="#fff" opacity="0.55"/>
                </svg>
              </div>
              <div>
                <div className="lx-brand-text-main">Coffee &amp;</div>
                <div className="lx-brand-text-sub">Client Portal</div>
              </div>
            </div>
            <p className="lx-subtitle">Silakan masuk untuk mengelola kedai Anda</p>

            <div className="lx-divider">
              <div className="lx-divider-line" />
              <span className="lx-divider-text">Masuk</span>
              <div className="lx-divider-line" />
            </div>

            {/* Error */}
            {error && (
              <div className="lx-error">
                <i className="ti ti-alert-circle" aria-hidden="true" />
                {error}
              </div>
            )}

            {/* Form — all logic untouched */}
            <form onSubmit={handleSubmit}>
              <div>
                <label className="lx-label">Alamat Email</label>
                <div className="lx-input-wrap">
                  <i className="ti ti-mail lx-input-icon" aria-hidden="true" />
                  <input
                    type="email"
                    className="lx-input"
                    value={dataForm.email}
                    onChange={(e) => setDataForm({ ...dataForm, email: e.target.value })}
                    placeholder="nama@tokokopi.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="lx-label">Password</label>
                <div className="lx-input-wrap">
                  <i className="ti ti-lock lx-input-icon" aria-hidden="true" />
                  <input
                    type="password"
                    className="lx-input"
                    value={dataForm.password}
                    onChange={(e) => setDataForm({ ...dataForm, password: e.target.value })}
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              <button type="submit" className="lx-btn" disabled={loading}>
                {loading && <span className="lx-btn-spinner" />}
                {loading ? "Memproses Masuk..." : "Masuk ke Sistem"}
              </button>
            </form>

            <div className="lx-footer">
              Belum punya akun tim?
              <Link to="/register" className="register-link" style={{ color: "#d97706", fontWeight: 700, marginLeft: 5, textDecoration: "none" }}>
                Daftar Sekarang
              </Link>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}

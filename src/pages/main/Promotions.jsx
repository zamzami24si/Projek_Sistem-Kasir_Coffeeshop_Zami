import React, { useState, useEffect } from "react";
import { FiSend, FiMail, FiCheckCircle, FiZap } from "react-icons/fi";

const campaignLogs = [
  { id: "CMP-01", name: "Blast Churn Risk Desember", target: "Churn Risk (>14 Hari)", sent: 45, claimed: 12, rate: "26.6%", color: "#f59e0b" },
  { id: "CMP-02", name: "Loyalty Reward VIP Coffee", target: "VIP (Kafein Akut)", sent: 18, claimed: 14, rate: "77.7%", color: "#10b981" },
];

export default function Promotions() {
  const [templates] = useState([
    { id: "T1", name: "Voucher Kangen Ngopi", text: "Halo Kak [Nama_Pelanggan], kami kangen nih! Ini voucher diskon 30% [Kode_Voucher] buat nemenin hari kamu. Yuk ke kedai!", type: "Churn Risk" },
    { id: "T2", name: "Apresiasi VIP Kafein", text: "Halo Sobat Kafein [Nama_Pelanggan]! Sebagai VIP, kamu berhak klaim Buy 1 Get 1 Free produk baru kami menggunakan kode [Kode_Voucher].", type: "VIP" },
  ]);

  const [selectedTemplate, setSelectedTemplate] = useState(templates[0].text);
  const [previewName, setPreviewName] = useState("Sarah Johnson");
  const [previewVoucher, setPreviewVoucher] = useState("KANGENKOPI30");
  const [blasting, setBlasting] = useState(false);
  const [blasted, setBlasted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(t);
  }, []);

  const renderPreview = () =>
    selectedTemplate
      .replace("[Nama_Pelanggan]", previewName)
      .replace("[Kode_Voucher]", previewVoucher);

  const handleBlast = () => {
    setBlasting(true);
    setTimeout(() => {
      setBlasting(false);
      setBlasted(true);
      setTimeout(() => setBlasted(false), 3000);
    }, 1800);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .promo-wrap { font-family: 'Plus Jakarta Sans', sans-serif; }

        /* fade-up */
        .fu { opacity: 0; transform: translateY(20px); transition: opacity 0.5s ease, transform 0.5s ease; }
        .fu.show { opacity: 1; transform: translateY(0); }
        .d1 { transition-delay: 0.06s; }
        .d2 { transition-delay: 0.14s; }
        .d3 { transition-delay: 0.22s; }

        /* header */
        .promo-header {
          background: linear-gradient(135deg, #2d1206 0%, #6F3414 50%, #b5652a 100%);
          border-radius: 20px;
          padding: 26px 30px;
          position: relative;
          overflow: hidden;
          box-shadow: 0 8px 32px rgba(111,52,20,0.3);
        }
        .promo-header::before {
          content: '';
          position: absolute; top: -50px; right: -30px;
          width: 200px; height: 200px; border-radius: 50%;
          background: rgba(255,255,255,0.05);
        }
        .promo-header::after {
          content: '';
          position: absolute; bottom: -60px; left: 80px;
          width: 240px; height: 240px; border-radius: 50%;
          background: rgba(255,255,255,0.04);
        }

        /* cards */
        .card {
          background: #fff;
          border-radius: 20px;
          border: 1.5px solid #ede8e3;
          box-shadow: 0 4px 20px rgba(111,52,20,0.07);
        }

        /* section label */
        .sec-label {
          font-size: 0.68rem;
          font-weight: 800;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #a07850;
          display: flex;
          align-items: center;
          gap: 7px;
          padding-bottom: 14px;
          border-bottom: 1.5px solid #f5ede6;
          margin-bottom: 16px;
        }

        /* template cards */
        .tmpl-card {
          border-radius: 14px;
          border: 1.5px solid #e8dfd7;
          padding: 12px 14px;
          cursor: pointer;
          transition: all 0.2s ease;
          background: #fdf9f6;
        }
        .tmpl-card:hover { border-color: #b07040; background: #fef5ec; transform: translateY(-1px); }
        .tmpl-card.active {
          border-color: #6F3414;
          background: linear-gradient(135deg, #fff8f2, #fef0e2);
          box-shadow: 0 0 0 3px rgba(111,52,20,0.1);
        }

        /* type badge */
        .type-badge {
          font-size: 0.6rem;
          font-weight: 800;
          padding: 3px 8px;
          border-radius: 6px;
          background: linear-gradient(135deg, #3b1a08, #6F3414);
          color: #fff;
        }

        /* textarea */
        .tmpl-textarea {
          width: 100%;
          padding: 12px 14px;
          background: #fdf9f6;
          border: 1.5px solid #e8dfd7;
          border-radius: 14px;
          font-size: 0.78rem;
          font-family: 'Courier New', monospace;
          color: #3b1a08;
          resize: vertical;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
          line-height: 1.6;
        }
        .tmpl-textarea:focus {
          border-color: #6F3414;
          box-shadow: 0 0 0 3px rgba(111,52,20,0.1);
        }

        /* variable chips */
        .var-chip {
          font-size: 0.65rem;
          font-family: 'Courier New', monospace;
          font-weight: 700;
          padding: 4px 10px;
          background: linear-gradient(135deg, #f5e6d8, #fde8cc);
          color: #7a3a12;
          border-radius: 8px;
          border: 1px solid #e8c9a0;
        }

        /* analytics table */
        .analytics-table { width: 100%; border-collapse: collapse; font-size: 0.8rem; }
        .analytics-table thead tr {
          background: linear-gradient(90deg, #fdf5ef, #fdf9f6);
          border-bottom: 1.5px solid #ede8e3;
        }
        .analytics-table th {
          padding: 12px 16px;
          font-size: 0.65rem;
          font-weight: 800;
          color: #a07850;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }
        .analytics-table td { padding: 13px 16px; }
        .analytics-table tbody tr {
          border-bottom: 1px solid #f5ede6;
          transition: background 0.18s;
          animation: rowIn 0.4s ease both;
        }
        .analytics-table tbody tr:last-child { border-bottom: none; }
        .analytics-table tbody tr:hover { background: #fdf5ef; }
        .analytics-table tbody tr:nth-child(1) { animation-delay: 0.35s; }
        .analytics-table tbody tr:nth-child(2) { animation-delay: 0.45s; }

        @keyframes rowIn {
          from { opacity: 0; transform: translateX(-6px); }
          to   { opacity: 1; transform: translateX(0); }
        }

        /* target badge */
        .target-badge {
          font-size: 0.67rem;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 8px;
          background: linear-gradient(135deg, #fef3c7, #fde68a);
          color: #92400e;
          border: 1px solid #fcd34d;
        }

        /* rate gradient text */
        .rate-text {
          font-weight: 900;
          font-size: 0.9rem;
          background: linear-gradient(135deg, #3b1a08, #6F3414);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        /* WhatsApp preview */
        .wa-bg {
          background: #ddd5c8;
          background-image: 
            radial-gradient(circle at 20% 20%, rgba(180,140,100,0.15) 0%, transparent 60%),
            radial-gradient(circle at 80% 80%, rgba(111,52,20,0.1) 0%, transparent 50%);
          border-radius: 16px;
          padding: 16px;
          min-height: 200px;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
        }
        .wa-bubble {
          background: #fff;
          padding: 12px 14px;
          border-radius: 16px;
          border-top-right-radius: 4px;
          max-width: 88%;
          align-self: flex-end;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          font-size: 0.78rem;
          color: #2d1a0e;
          line-height: 1.55;
          animation: bubblePop 0.35s cubic-bezier(.34,1.56,.64,1) both;
        }
        @keyframes bubblePop {
          from { opacity: 0; transform: scale(0.88); }
          to   { opacity: 1; transform: scale(1); }
        }

        /* sim inputs */
        .sim-input {
          width: 100%;
          background: #fdf9f6;
          border: 1.5px solid #e8dfd7;
          border-radius: 10px;
          padding: 7px 10px;
          font-size: 0.78rem;
          font-family: inherit;
          color: #3b1a08;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .sim-input:focus {
          border-color: #6F3414;
          box-shadow: 0 0 0 3px rgba(111,52,20,0.08);
        }
        .sim-label {
          font-size: 0.6rem;
          font-weight: 800;
          letter-spacing: 0.09em;
          text-transform: uppercase;
          color: #b09070;
          display: block;
          margin-bottom: 5px;
        }

        /* blast button */
        .blast-btn {
          width: 100%;
          padding: 13px;
          border-radius: 14px;
          border: none;
          font-family: inherit;
          font-size: 0.82rem;
          font-weight: 800;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          letter-spacing: 0.02em;
          transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
          position: relative;
          overflow: hidden;
        }
        .blast-btn.idle {
          background: linear-gradient(135deg, #3b1a08 0%, #6F3414 60%, #a0522d 100%);
          color: #fff;
          box-shadow: 0 6px 22px rgba(111,52,20,0.35);
        }
        .blast-btn.idle:hover { opacity: 0.9; transform: translateY(-2px); box-shadow: 0 10px 28px rgba(111,52,20,0.4); }
        .blast-btn.idle:active { transform: translateY(0); }
        .blast-btn.loading {
          background: linear-gradient(135deg, #6F3414, #a0522d);
          color: #fde8cc;
          cursor: not-allowed;
        }
        .blast-btn.success {
          background: linear-gradient(135deg, #065f46, #059669);
          color: #fff;
          box-shadow: 0 6px 22px rgba(5,150,105,0.35);
        }

        /* spinner */
        @keyframes spin { to { transform: rotate(360deg); } }
        .spinner {
          width: 14px; height: 14px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          display: inline-block;
        }

        /* shimmer on loading btn */
        .blast-btn.loading::after {
          content: '';
          position: absolute;
          top: 0; left: -100%;
          width: 60%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent);
          animation: shimmer 1s infinite;
        }
        @keyframes shimmer { to { left: 160%; } }
      `}</style>

      <div className="promo-wrap" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

        {/* ── Header ── */}
        <div className={`promo-header fu ${visible ? "show" : ""}`}>
          <div style={{ position: "relative", zIndex: 1 }}>
            <h1 style={{ fontSize: "1.45rem", fontWeight: 800, color: "#fff", margin: 0, letterSpacing: "-0.01em" }}>
              Campaign Center
            </h1>
            <p style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.6)", margin: "5px 0 0", fontWeight: 500 }}>
              Pusat otomatisasi promosi cerdas dan manajemen broadcast CRM.
            </p>
          </div>
        </div>

        {/* ── Grid ── */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "20px" }}>

          {/* ── LEFT+CENTER: Template Builder + Analytics ── */}
          <div style={{ gridColumn: "span 2", display: "flex", flexDirection: "column", gap: "20px" }}>

            {/* Template Builder */}
            <div className={`card fu d1 ${visible ? "show" : ""}`} style={{ padding: "22px" }}>
              <div className="sec-label">
                <FiMail color="#6F3414" size={13} /> Dynamic Message Template Builder
              </div>

              <div style={{ marginBottom: "14px" }}>
                <p style={{ fontSize: "0.67rem", fontWeight: 800, color: "#a07850", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "10px" }}>
                  Pilih Aturan Trigger Otomatis
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  {templates.map((t) => (
                    <div
                      key={t.id}
                      className={`tmpl-card ${selectedTemplate === t.text ? "active" : ""}`}
                      onClick={() => setSelectedTemplate(t.text)}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                        <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#3b1a08" }}>{t.name}</span>
                        <span className="type-badge">{t.type}</span>
                      </div>
                      <p style={{ fontSize: "0.7rem", color: "#9a7860", margin: 0, lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                        {t.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p style={{ fontSize: "0.67rem", fontWeight: 800, color: "#a07850", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "8px" }}>
                  Draft Teks Promosi
                </p>
                <textarea
                  className="tmpl-textarea"
                  rows={4}
                  value={selectedTemplate}
                  onChange={(e) => setSelectedTemplate(e.target.value)}
                />
                <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                  <span className="var-chip">[Nama_Pelanggan]</span>
                  <span className="var-chip">[Kode_Voucher]</span>
                </div>
              </div>
            </div>

            {/* Analytics Table */}
            <div className={`card fu d2 ${visible ? "show" : ""}`} style={{ overflow: "hidden" }}>
              <div style={{ padding: "16px 20px", borderBottom: "1.5px solid #f5ede6", background: "linear-gradient(90deg, #fdf5ef, #fdf9f6)" }}>
                <p className="sec-label" style={{ margin: 0, paddingBottom: 0, border: "none" }}>
                  <FiCheckCircle color="#6F3414" size={13} /> Campaign Analytics Log
                </p>
              </div>
              <table className="analytics-table">
                <thead>
                  <tr>
                    <th>Nama Kampanye</th>
                    <th>Segmentasi</th>
                    <th style={{ textAlign: "center" }}>Terkirim</th>
                    <th style={{ textAlign: "center" }}>Diklaim</th>
                    <th style={{ textAlign: "center" }}>Conv. Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {campaignLogs.map((log) => (
                    <tr key={log.id}>
                      <td style={{ fontWeight: 700, color: "#3b1a08" }}>{log.name}</td>
                      <td><span className="target-badge">{log.target}</span></td>
                      <td style={{ textAlign: "center", color: "#9a7860", fontWeight: 600 }}>{log.sent} WA</td>
                      <td style={{ textAlign: "center", color: "#059669", fontWeight: 800 }}>{log.claimed}</td>
                      <td style={{ textAlign: "center" }}><span className="rate-text">{log.rate}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── RIGHT: WhatsApp Preview ── */}
          <div className={`card fu d3 ${visible ? "show" : ""}`} style={{ padding: "22px", display: "flex", flexDirection: "column", gap: "16px" }}>
            <div className="sec-label">
              <FiSend color="#059669" size={13} /> Live WhatsApp Preview
            </div>

            {/* WA bubble */}
            <div className="wa-bg">
              <div className="wa-bubble" key={renderPreview()}>
                <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{renderPreview()}</p>
                <span style={{ fontSize: "0.6rem", color: "#9a9a9a", display: "block", textAlign: "right", marginTop: "6px" }}>
                  18:30 ✓✓
                </span>
              </div>
            </div>

            {/* Simulasi inputs */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <div>
                <label className="sim-label">Nama</label>
                <input className="sim-input" value={previewName} onChange={(e) => setPreviewName(e.target.value)} />
              </div>
              <div>
                <label className="sim-label">Voucher</label>
                <input className="sim-input" value={previewVoucher} onChange={(e) => setPreviewVoucher(e.target.value)} />
              </div>
            </div>

            {/* Blast button */}
            <button
              className={`blast-btn ${blasted ? "success" : blasting ? "loading" : "idle"}`}
              onClick={handleBlast}
              disabled={blasting}
              style={{ marginTop: "auto" }}
            >
              {blasting ? (
                <><span className="spinner" /> Mengirim ke segmen...</>
              ) : blasted ? (
                <><FiCheckCircle size={14} /> Blast Berhasil Dikirim!</>
              ) : (
                <><FiZap size={14} /> BLAST OTOMATIS KE SEGMEN</>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
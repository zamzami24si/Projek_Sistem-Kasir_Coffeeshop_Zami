import React, { useState, useEffect } from "react";

const dummyReports = [
  { id: "TRX-001", date: "2026-06-06", item: "Kopi Susu Gula Aren", qty: 2, total: 40000, type: "E-Wallet" },
  { id: "TRX-002", date: "2026-06-06", item: "Croissant Almond", qty: 1, total: 30000, type: "Cash" },
  { id: "TRX-003", date: "2026-06-05", item: "Iced Americano", qty: 3, total: 66000, type: "E-Wallet" },
  { id: "TRX-004", date: "2026-06-05", item: "Cafe Latte", qty: 1, total: 28000, type: "Cash" },
  { id: "TRX-005", date: "2026-06-04", item: "Matcha Latte + Brownies", qty: 2, total: 55000, type: "E-Wallet" },
];

export default function Reports() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .reports-wrap {
          font-family: 'Plus Jakarta Sans', sans-serif;
        }

        /* ── fade-up entrance ── */
        .fade-up {
          opacity: 0;
          transform: translateY(18px);
          transition: opacity 0.55s ease, transform 0.55s ease;
        }
        .fade-up.show { opacity: 1; transform: translateY(0); }
        .delay-1 { transition-delay: 0.08s; }
        .delay-2 { transition-delay: 0.16s; }
        .delay-3 { transition-delay: 0.24s; }

        /* ── gradient header card ── */
        .header-card {
          background: linear-gradient(135deg, #3b1a08 0%, #6F3414 45%, #a0522d 100%);
          border-radius: 20px;
          padding: 28px 32px;
          position: relative;
          overflow: hidden;
          box-shadow: 0 8px 32px rgba(111,52,20,0.28);
        }
        .header-card::before {
          content: '';
          position: absolute;
          top: -40px; right: -40px;
          width: 180px; height: 180px;
          border-radius: 50%;
          background: rgba(255,255,255,0.06);
        }
        .header-card::after {
          content: '';
          position: absolute;
          bottom: -55px; left: 60px;
          width: 220px; height: 220px;
          border-radius: 50%;
          background: rgba(255,255,255,0.04);
        }

        /* ── export button ── */
        .export-btn {
          background: rgba(255,255,255,0.18);
          border: 1.5px solid rgba(255,255,255,0.35);
          color: #fff;
          font-size: 0.8rem;
          font-weight: 700;
          padding: 10px 20px;
          border-radius: 12px;
          cursor: pointer;
          backdrop-filter: blur(6px);
          transition: background 0.2s, transform 0.15s, box-shadow 0.2s;
          letter-spacing: 0.01em;
          position: relative;
          z-index: 1;
        }
        .export-btn:hover {
          background: rgba(255,255,255,0.28);
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(0,0,0,0.2);
        }
        .export-btn:active { transform: translateY(0); }

        /* ── filter bar ── */
        .filter-bar {
          background: #fff;
          border: 1.5px solid #ede8e3;
          border-radius: 16px;
          padding: 16px 20px;
          display: flex;
          gap: 16px;
          align-items: flex-end;
          box-shadow: 0 2px 12px rgba(111,52,20,0.06);
        }
        .filter-bar label {
          font-size: 0.68rem;
          font-weight: 700;
          color: #a07850;
          letter-spacing: 0.07em;
          text-transform: uppercase;
          display: block;
          margin-bottom: 5px;
        }
        .filter-bar input[type="date"] {
          border: 1.5px solid #e4dbd4;
          border-radius: 10px;
          padding: 8px 12px;
          font-size: 0.82rem;
          color: #4a3020;
          font-family: inherit;
          background: #fdf9f6;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .filter-bar input[type="date"]:focus {
          border-color: #6F3414;
          box-shadow: 0 0 0 3px rgba(111,52,20,0.1);
        }
        .filter-btn {
          background: linear-gradient(135deg, #6F3414, #a0522d);
          color: #fff;
          font-size: 0.8rem;
          font-weight: 700;
          padding: 9px 20px;
          border-radius: 10px;
          border: none;
          cursor: pointer;
          font-family: inherit;
          transition: opacity 0.2s, transform 0.15s;
          box-shadow: 0 3px 12px rgba(111,52,20,0.25);
        }
        .filter-btn:hover { opacity: 0.88; transform: translateY(-1px); }
        .filter-btn:active { transform: translateY(0); }

        /* ── table card ── */
        .table-card {
          background: #fff;
          border-radius: 20px;
          border: 1.5px solid #ede8e3;
          box-shadow: 0 4px 24px rgba(111,52,20,0.07);
          overflow: hidden;
        }
        .table-card table { width: 100%; border-collapse: collapse; }
        .table-card thead tr {
          background: linear-gradient(90deg, #fdf5ef 0%, #fdf9f6 100%);
          border-bottom: 1.5px solid #ede8e3;
        }
        .table-card th {
          padding: 14px 22px;
          font-size: 0.67rem;
          font-weight: 800;
          color: #a07850;
          text-transform: uppercase;
          letter-spacing: 0.09em;
        }
        .table-card tbody tr {
          border-bottom: 1px solid #f5f0eb;
          transition: background 0.18s;
          animation: rowFadeIn 0.4s ease both;
        }
        .table-card tbody tr:last-child { border-bottom: none; }
        .table-card tbody tr:hover { background: #fdf5ef; }

        @keyframes rowFadeIn {
          from { opacity: 0; transform: translateX(-8px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        .table-card tbody tr:nth-child(1) { animation-delay: 0.30s; }
        .table-card tbody tr:nth-child(2) { animation-delay: 0.38s; }
        .table-card tbody tr:nth-child(3) { animation-delay: 0.46s; }
        .table-card tbody tr:nth-child(4) { animation-delay: 0.54s; }
        .table-card tbody tr:nth-child(5) { animation-delay: 0.62s; }

        .table-card td { padding: 14px 22px; font-size: 0.85rem; color: #4a3020; }

        .trx-id {
          font-family: 'Courier New', monospace;
          font-weight: 800;
          font-size: 0.78rem;
          background: linear-gradient(135deg, #6F3414, #c0703a);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .badge-ewallet {
          background: linear-gradient(135deg, #dbeafe, #bfdbfe);
          color: #1d4ed8;
          font-size: 0.72rem;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 8px;
          border: 1px solid #bfdbfe;
        }
        .badge-cash {
          background: linear-gradient(135deg, #d1fae5, #a7f3d0);
          color: #065f46;
          font-size: 0.72rem;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 8px;
          border: 1px solid #a7f3d0;
        }

        .total-cell {
          font-weight: 800;
          font-size: 0.88rem;
          background: linear-gradient(135deg, #3b1a08, #6F3414);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      `}</style>

      <div className="reports-wrap" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

        {/* ── Header Card ── */}
        <div className={`header-card fade-up ${visible ? "show" : ""}`}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h1 style={{ fontSize: "1.45rem", fontWeight: 800, color: "#fff", margin: 0, letterSpacing: "-0.01em" }}>
                Sales Report Log
              </h1>
              <p style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.65)", margin: "5px 0 0", fontWeight: 500 }}>
                Riwayat pembukuan dan laporan transaksi penjualan kedai kopi
              </p>
            </div>
            <button
              className="export-btn"
              onClick={() => alert("Simulasi: Laporan berhasil diexport ke Excel/PDF!")}
            >
              📥 Export Report (CSV)
            </button>
          </div>
        </div>

        {/* ── Filter Bar ── */}
        <div className={`filter-bar fade-up delay-1 ${visible ? "show" : ""}`}>
          <div>
            <label>Dari Tanggal</label>
            <input type="date" defaultValue="2026-06-01" />
          </div>
          <div>
            <label>Sampai Tanggal</label>
            <input type="date" defaultValue="2026-06-06" />
          </div>
          <button className="filter-btn">🔍 Filter</button>
        </div>

        {/* ── Table ── */}
        <div className={`table-card fade-up delay-2 ${visible ? "show" : ""}`}>
          <table>
            <thead>
              <tr>
                <th>ID Transaksi</th>
                <th>Tanggal</th>
                <th>Item Menu</th>
                <th>Qty</th>
                <th>Pembayaran</th>
                <th style={{ textAlign: "right" }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {dummyReports.map((r) => (
                <tr key={r.id}>
                  <td><span className="trx-id">{r.id}</span></td>
                  <td style={{ color: "#9a7860", fontWeight: 500 }}>{r.date}</td>
                  <td style={{ fontWeight: 600, color: "#3b1a08" }}>{r.item}</td>
                  <td style={{ color: "#7a5540" }}>{r.qty}x</td>
                  <td>
                    <span className={r.type === "E-Wallet" ? "badge-ewallet" : "badge-cash"}>
                      {r.type === "E-Wallet" ? "💳 E-Wallet" : "💵 Cash"}
                    </span>
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <span className="total-cell">Rp {r.total.toLocaleString("id-ID")}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </>
  );
}
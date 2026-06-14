import React, { useState, useEffect } from "react";
import { FiClock, FiCheckCircle, FiCoffee, FiShoppingBag, FiLayers } from "react-icons/fi";
import { supabase } from "../../lib/supabaseClient";

export default function History() {
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      try { return JSON.parse(savedUser); } catch (e) { return null; }
    }
    return null;
  });

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fungsi untuk mengambil data riwayat khusus user yang login
  const fetchUserHistory = async (user) => {
    try {
      setLoading(true);
      if (!user) return;

      // 1. Ambil data orders dan order_items terlebih dahulu (Tanpa join otomatis agar tidak error relasi ganda)
      const { data: ordersData, error: ordersError } = await supabase
        .from("orders")
        .select(`
          id, 
          total_price, 
          status, 
          order_type, 
          payment_status, 
          created_at,
          order_items (
            quantity,
            price_at_purchase,
            product_id,
            menu_id
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (ordersError) throw ordersError;
      
      if (!ordersData || ordersData.length === 0) {
        setOrders([]);
        return;
      }

      // 2. Ambil seluruh data master produk dari tabel products untuk pencocokan nama
      const { data: productsData, error: productsError } = await supabase
        .from("products")
        .select("id, name");

      if (productsError) throw productsError;

      // Membuat kamus (mapping) pasangan ID Produk -> Nama Produk
      const productMap = {};
      if (productsData) {
        productsData.forEach(p => {
          productMap[p.id] = p.name;
        });
      }

      // 3. Gabungkan nama produk ke dalam struktur order_items secara manual
      const formattedOrders = ordersData.map(order => ({
        ...order,
        order_items: (order.order_items || []).map(item => {
          // Sistem akan mendeteksi apakah database Anda memakai product_id atau menu_id
          const actualProductId = item.product_id || item.menu_id;
          return {
            ...item,
            custom_product_name: productMap[actualProductId] || "Menu Tidak Diketahui"
          };
        })
      }));

      setOrders(formattedOrders);
    } catch (err) {
      console.error("Gagal mengambil riwayat transaksi:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!currentUser) {
      window.location.href = "/login";
      return;
    }
    fetchUserHistory(currentUser);
  }, [currentUser]);

  if (loading) {
    return (
      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        gap: "16px",
        background: "linear-gradient(135deg, #1c1917 0%, #0c0a09 100%)",
        position: "relative"
      }}>
        <div style={{
          width: 64,
          height: 64,
          borderRadius: "50%",
          background: "linear-gradient(135deg, #b45309, #f59e0b)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 0 30px rgba(217,119,6,0.4)"
        }}>
          <FiCoffee style={{ color: "#fff", animation: "spin 1s linear infinite" }} size={28} />
        </div>
        <p style={{ fontSize: 13, color: "#d6d3d1", fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>
          Memuat kisah rasa…
        </p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    /* ── FULL BACKGROUND WRAPPER IMPRESIF & LUAS ── */
    <div className="hist-viewport-wrapper">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&display=swap');

        .hist-viewport-wrapper {
          min-height: 100vh;
          width: 100%;
          position: absolute;
          top: 0;
          left: 0;
          z-index: 1;
          background-image: 
            linear-gradient(to bottom, rgba(12, 10, 9, 0.90), rgba(28, 25, 23, 0.95)),
            url('https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=1600&auto=format&fit=crop');
          background-size: cover;
          background-position: center;
          background-attachment: fixed;
          padding: 6rem 1.5rem 4rem; 
          box-sizing: border-box;
        }

        @keyframes historyFadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .hist-root { 
          animation: historyFadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
          max-width: 850px;
          margin: 0 auto;
        }

        /* ── Header Modis ── */
        .hist-header {
          display: flex;
          align-items: center;
          gap: 20px;
          padding-bottom: 2rem;
          margin-bottom: 2.5rem;
          border-bottom: 1px solid rgba(245, 158, 11, 0.25);
        }
        .hist-header-icon {
          width: 58px;
          height: 58px;
          border-radius: 18px;
          background: linear-gradient(135deg, #b45309, #f59e0b);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 8px 24px rgba(217, 119, 6, 0.35);
        }
        .hist-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 28px;
          font-weight: 700;
          color: #fff;
          margin: 0 0 4px;
          line-height: 1.2;
          letter-spacing: 0.5px;
        }
        .hist-subtitle {
          font-size: 13px;
          color: #d6d3d1;
          margin: 0;
          font-weight: 400;
          opacity: 0.85;
        }

        /* ── Empty State Premium ── */
        .hist-empty {
          text-align: center;
          padding: 6rem 2rem;
          background: rgba(28, 25, 23, 0.6);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          box-shadow: 0 20px 50px rgba(0,0,0,0.3);
          border-radius: 28px;
        }
        .hist-empty-icon {
          width: 80px; height: 80px;
          border-radius: 50%;
          background: rgba(245, 158, 11, 0.15);
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 1.5rem;
          color: #f59e0b;
          border: 1px solid rgba(245, 158, 11, 0.3);
        }
        .hist-empty-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 22px;
          font-weight: 600;
          color: #ffffff;
          margin: 0 0 8px;
        }
        .hist-empty-desc {
          font-size: 14px;
          color: #a8a29e;
          margin: 0 auto;
          max-width: 300px;
          line-height: 1.6;
        }

        /* ── Order Card ── */
        .hist-card {
          background: rgba(30, 27, 24, 0.65);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          box-shadow: 0 10px 35px rgba(0, 0, 0, 0.25), inset 0 1px 1px rgba(255,255,255,0.05);
          border-radius: 22px;
          padding: 1.75rem;
          margin-bottom: 1.5rem;
          transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
          position: relative;
          overflow: hidden;
        }
        .hist-card::before {
          content: '';
          position: absolute;
          left: 0; top: 0; bottom: 0;
          width: 5px;
          border-radius: 22px 0 0 22px;
        }
        .hist-card.status-completed::before { background: linear-gradient(to bottom, #10b981, #059669); }
        .hist-card.status-processing::before { background: linear-gradient(to bottom, #3b82f6, #1d4ed8); }
        .hist-card.status-pending::before { background: linear-gradient(to bottom, #f59e0b, #d97706); }
        
        .hist-card:hover {
          box-shadow: 0 15px 45px rgba(245, 158, 11, 0.12);
          transform: translateY(-4px);
          background: rgba(38, 34, 30, 0.75);
          border-color: rgba(245, 158, 11, 0.3);
        }

        .hist-card-top {
          display: flex;
          flex-wrap: wrap;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 1.25rem;
          padding-left: 8px;
        }

        .hist-order-id {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 19px;
          font-weight: 700;
          color: #ffffff;
          margin: 0 0 8px;
        }
        .hist-badges {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          align-items: center;
        }
        .hist-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.6px;
          text-transform: uppercase;
          padding: 4px 12px;
          border-radius: 50px;
        }
        .badge-completed { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); }
        .badge-processing { background: rgba(59, 130, 246, 0.15); color: #60a5fa; border: 1px solid rgba(59, 130, 246, 0.3); }
        .badge-pending { background: rgba(245, 158, 11, 0.15); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.3); }
        .badge-type { background: rgba(255, 255, 255, 0.08); color: #e7e5e4; border: 1px solid rgba(255, 255, 255, 0.1); }

        .hist-date {
          font-size: 12px;
          color: #a8a29e;
          font-weight: 500;
          margin-top: 8px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .hist-total-wrap {
          text-align: right;
          flex-shrink: 0;
        }
        .hist-total-label {
          font-size: 10px;
          color: #a8a29e;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 4px;
        }
        .hist-total-value {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 24px;
          font-weight: 700;
          color: #fbbf24;
          line-height: 1.1;
          margin-bottom: 8px;
        }
        .hist-pay-badge {
          display: inline-block;
          font-size: 10px;
          font-weight: 800;
          padding: 4px 12px;
          border-radius: 50px;
          letter-spacing: 0.5px;
          text-transform: uppercase;
        }
        .pay-paid { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); }
        .pay-unpaid { background: rgba(239, 68, 68, 0.15); color: #fca5a5; border: 1px solid rgba(239, 68, 68, 0.3); }

        /* ── Detail Pembelian Menu ── */
        .hist-items-wrap {
          background: rgba(0, 0, 0, 0.25);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 14px;
          padding: 1rem 1.25rem;
          margin-left: 8px;
        }
        .hist-items-label {
          font-size: 11px;
          font-weight: 800;
          color: #a8a29e;
          text-transform: uppercase;
          letter-spacing: 1px;
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 10px;
        }
        .hist-item-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 13px;
          color: #e7e5e4;
          font-weight: 500;
          padding: 6px 0;
          border-bottom: 1px dashed rgba(255, 255, 255, 0.08);
        }
        .hist-item-row:last-child { border-bottom: none; padding-bottom: 0; }
        .hist-item-name { display: flex; align-items: center; gap: 8px; }
        .hist-item-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #f59e0b;
          flex-shrink: 0;
        }
        .hist-item-qty {
          font-weight: 800;
          color: #fff;
          background: #b45309;
          padding: 1px 6px;
          border-radius: 5px;
          font-size: 11px;
        }
        .hist-item-price {
          color: #d6d3d1;
          font-family: monospace;
          font-size: 13px;
        }

        .hist-divider {
          border: none;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          margin: 1.25rem 0 1.25rem 8px;
        }
      `}</style>

      <div className="hist-root">

        {/* ── Header ── */}
        <div className="hist-header">
          <div className="hist-header-icon">
            <FiClock color="#fff" size={24} />
          </div>
          <div>
            <h1 className="hist-title">Riwayat Pesanan Kamu</h1>
            <p className="hist-subtitle">Daftar seluruh transaksi pemesanan kopi dan makanan Anda di toko kami.</p>
          </div>
        </div>

        {/* ── Empty State ── */}
        {orders.length === 0 ? (
          <div className="hist-empty">
            <div className="hist-empty-icon">
              <FiShoppingBag size={32} />
            </div>
            <p className="hist-empty-title">Belum Ada Riwayat Pesanan</p>
            <p className="hist-empty-desc">
              Kamu belum pernah memesan menu kami melalui meja mandiri. Yuk belanja sekarang!
            </p>
          </div>
        ) : (

          /* ── Order Cards ── */
          <div>
            {orders.map((order) => {
              const statusKey = order.status === "completed" ? "completed"
                : order.status === "processing" ? "processing"
                : "pending";

              return (
                <div key={order.id} className={`hist-card status-${statusKey}`}>

                  {/* Top Row */}
                  <div className="hist-card-top">
                    <div>
                      <p className="hist-order-id">Order #{order.id}</p>
                      <div className="hist-badges">
                        {/* Status badge */}
                        <span className={`hist-badge badge-${statusKey}`}>
                          {statusKey === "completed" && <FiCheckCircle size={10} />}
                          {statusKey === "processing" && <FiCoffee size={10} />}
                          {statusKey === "pending" && <FiClock size={10} />}
                          {order.status}
                        </span>
                        {/* Order type badge */}
                        <span className="hist-badge badge-type">
                          {order.order_type === "dine_in" ? "Makan Di Sini" : "Bawa Pulang"}
                        </span>
                      </div>
                      <p className="hist-date">
                        <FiClock size={11} />
                        {new Date(order.created_at).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" })} WIB
                      </p>
                    </div>

                    {/* Total + Payment */}
                    <div className="hist-total-wrap">
                      <p className="hist-total-label">Total Transaksi</p>
                      <p className="hist-total-value">
                        Rp {order.total_price?.toLocaleString("id-ID")}
                      </p>
                      <span className={`hist-pay-badge ${order.payment_status === "paid" ? "pay-paid" : "pay-unpaid"}`}>
                        {order.payment_status === "paid" ? "Lunas" : "Belum Bayar"}
                      </span>
                    </div>
                  </div>

                  <hr className="hist-divider" />

                  {/* Items */}
                  <div className="hist-items-wrap">
                    <p className="hist-items-label">
                      <FiLayers size={11} /> Items
                    </p>
                    {order.order_items?.map((item, idx) => (
                      <div key={idx} className="hist-item-row">
                        <div className="hist-item-name">
                          <div className="hist-item-dot" />
                          {/* Memanggil nama produk hasil mapping manual */}
                          {item.custom_product_name}
                          <span className="hist-item-qty">x{item.quantity}</span>
                        </div>
                        <span className="hist-item-price">
                          Rp {(item.price_at_purchase * item.quantity).toLocaleString("id-ID")}
                        </span>
                      </div>
                    ))}
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
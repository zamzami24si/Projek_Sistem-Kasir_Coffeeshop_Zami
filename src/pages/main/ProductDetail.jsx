import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { FaCoffee, FaArrowLeft, FaBoxes } from "react-icons/fa";
import { FiStar, FiPackage, FiAlertTriangle, FiCheckCircle } from "react-icons/fi";

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [reordered, setReordered] = useState(false);

  const localInventoryDB = [
    { id: "1", name: "Coffee Beans (Arabica)", cat: "Ingredients", qty: 25, unit: "kg", min: 10, brand: "Gayo Highlands", rating: "4.9", price: 12000, desc: "Premium grade single-origin Arabica coffee beans, perfectly medium roasted.", img: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500" },
    { id: "2", name: "Milk Premium", cat: "Ingredients", qty: 50, unit: "liters", min: 20, brand: "Greenfields Pro", rating: "4.8", price: 21000, desc: "Fresh pasteurized whole milk, structured specifically for high-quality latte art texturing.", img: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500" },
    { id: "3", name: "Flour T65", cat: "Ingredients", qty: 8, unit: "kg", min: 15, brand: "Moulins Bourgeois", rating: "4.7", price: 35000, desc: "Traditional French imported flour perfect for creating crusty artisan sourdough breads.", img: "https://images.unsplash.com/photo-1708852174351-40be9b2518e3?w=500" },
    { id: "4", name: "Paper Cups (16oz)", cat: "Supplies", qty: 150, unit: "pcs", min: 200, brand: "EcoPack Co", rating: "4.5", price: 1200, desc: "Biodegradable insulated double-wall paper cups to ensure safe hot takeaway fulfillment.", img: "https://images.unsplash.com/photo-1517256064527-09c53b2d0c6f?w=500" },
    { id: "5", name: "Vanilla Extract", cat: "Ingredients", qty: 2, unit: "liters", min: 5, brand: "Madagascar Bourbon", rating: "5.0", price: 450000, desc: "Pure vanilla bean extract fluid providing intense aroma profiles for gourmet bakeries.", img: "https://images.unsplash.com/photo-1608686207856-001b95cf60ca?w=500" },
  ];

  useEffect(() => {
    const item = localInventoryDB.find((p) => p.id === id);
    setProduct(item || null);
    setLoading(false);
    setTimeout(() => setVisible(true), 60);
  }, [id]);

  const handleReorder = () => {
    setReordering(true);
    setTimeout(() => {
      setReordering(false);
      setReordered(true);
      setTimeout(() => setReordered(false), 3000);
    }, 1800);
  };

  const isLow = product && product.qty < product.min;

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "200px", gap: "10px", color: "#9a7860", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        <span style={{ fontSize: "1.5rem", animation: "spin 1.2s linear infinite", display: "inline-block" }}>☕</span>
        <span style={{ fontWeight: 600 }}>Brewing your data...</span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!product) {
    return (
      <div style={{ textAlign: "center", padding: "60px 20px", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        <h2 style={{ color: "#dc2626", fontWeight: 800, fontSize: "1.2rem" }}>Item Not Found</h2>
        <Link to="/inventory" style={{ color: "#9a7860", fontSize: "0.85rem", marginTop: "8px", display: "inline-block" }}>
          ← Return to warehouse table
        </Link>
      </div>
    );
  }

  const stockPct = Math.min(100, Math.round((product.qty / (product.min * 2)) * 100));

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap');
        .pd-wrap { font-family: 'Plus Jakarta Sans', sans-serif; }

        /* fade-up */
        .fu { opacity: 0; transform: translateY(22px); transition: opacity 0.55s ease, transform 0.55s ease; }
        .fu.show { opacity: 1; transform: translateY(0); }
        .d1 { transition-delay: 0.08s; }
        .d2 { transition-delay: 0.16s; }
        .d3 { transition-delay: 0.24s; }

        /* back link */
        .back-link {
          display: inline-flex; align-items: center; gap: 8px;
          font-size: 0.8rem; font-weight: 700; color: #9a7860;
          text-decoration: none; padding: 8px 14px;
          border-radius: 10px; border: 1.5px solid #ede8e3;
          background: #fff; transition: all 0.2s;
        }
        .back-link:hover { color: #6F3414; border-color: #6F3414; background: #fdf5ef; transform: translateX(-2px); }

        /* main card */
        .main-card {
          background: #fff;
          border-radius: 24px;
          border: 1.5px solid #ede8e3;
          box-shadow: 0 8px 40px rgba(111,52,20,0.1);
          overflow: hidden;
          display: flex;
        }

        /* image pane */
        .img-pane {
          width: 48%;
          position: relative;
          overflow: hidden;
          background: linear-gradient(145deg, #fdf5ef 0%, #f5e6d8 100%);
          display: flex; align-items: center; justify-content: center;
          padding: 28px;
          flex-shrink: 0;
        }
        .img-pane::before {
          content: '';
          position: absolute; top: -40px; right: -40px;
          width: 160px; height: 160px; border-radius: 50%;
          background: rgba(111,52,20,0.06);
        }
        .img-pane::after {
          content: '';
          position: absolute; bottom: -50px; left: -20px;
          width: 200px; height: 200px; border-radius: 50%;
          background: rgba(111,52,20,0.04);
        }
        .product-img {
          width: 100%; height: 300px; object-fit: cover;
          border-radius: 18px;
          box-shadow: 0 12px 40px rgba(111,52,20,0.2);
          position: relative; z-index: 1;
          transition: transform 0.5s cubic-bezier(.34,1.2,.64,1);
        }
        .product-img:hover { transform: scale(1.04); }

        /* low-stock badge on image */
        .stock-badge {
          position: absolute; top: 20px; left: 20px; z-index: 2;
          font-size: 0.65rem; font-weight: 800; padding: 5px 12px;
          border-radius: 20px; letter-spacing: 0.06em; text-transform: uppercase;
        }
        .stock-badge.low { background: linear-gradient(135deg, #fee2e2, #fca5a5); color: #991b1b; border: 1px solid #fca5a5; }
        .stock-badge.ok  { background: linear-gradient(135deg, #d1fae5, #a7f3d0); color: #065f46; border: 1px solid #a7f3d0; }

        /* content pane */
        .content-pane {
          flex: 1;
          padding: 32px 30px;
          display: flex; flex-direction: column; justify-content: space-between;
          border-left: 1.5px solid #f0e8e0;
        }

        /* category chip */
        .cat-chip {
          display: inline-flex; align-items: center; gap: 6px;
          font-size: 0.65rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase;
          background: linear-gradient(135deg, #3b1a08, #6F3414);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
          margin-bottom: 6px;
        }

        /* product name */
        .prod-name {
          font-size: 1.7rem; font-weight: 900; color: #1a0a03;
          letter-spacing: -0.025em; line-height: 1.15;
          margin: 0 0 22px;
        }

        /* detail rows */
        .detail-row {
          display: flex; justify-content: space-between; align-items: center;
          padding: 11px 0;
          border-bottom: 1px solid #f5ede6;
          font-size: 0.82rem;
        }
        .detail-row:last-child { border-bottom: none; }
        .detail-label { color: #b09070; font-weight: 500; }
        .detail-value { font-weight: 700; color: #3b1a08; }

        /* stock bar */
        .stock-bar-bg {
          background: #f5ede6;
          border-radius: 99px;
          height: 6px;
          overflow: hidden;
          margin-top: 6px;
        }
        .stock-bar-fill {
          height: 100%;
          border-radius: 99px;
          transition: width 1s cubic-bezier(.34,1.2,.64,1);
        }

        /* price box */
        .price-box {
          background: linear-gradient(135deg, #fdf5ef 0%, #fde8cc 100%);
          border: 1.5px solid #f0d5b0;
          border-radius: 18px;
          padding: 16px 20px;
          margin-bottom: 14px;
        }
        .price-label { font-size: 0.62rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: #b09070; margin-bottom: 4px; }
        .price-value {
          font-size: 1.7rem; font-weight: 900; letter-spacing: -0.02em;
          background: linear-gradient(135deg, #3b1a08, #6F3414);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }

        /* reorder button */
        .reorder-btn {
          width: 100%; padding: 14px;
          border-radius: 14px; border: none;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 0.85rem; font-weight: 800;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
          position: relative; overflow: hidden;
        }
        .reorder-btn.idle {
          background: linear-gradient(135deg, #3b1a08 0%, #6F3414 60%, #a0522d 100%);
          color: #fff;
          box-shadow: 0 6px 22px rgba(111,52,20,0.35);
        }
        .reorder-btn.idle:hover { opacity: 0.9; transform: translateY(-2px); box-shadow: 0 10px 28px rgba(111,52,20,0.42); }
        .reorder-btn.idle:active { transform: translateY(0); }
        .reorder-btn.loading { background: linear-gradient(135deg, #6F3414, #a0522d); color: #fde8cc; cursor: not-allowed; }
        .reorder-btn.success { background: linear-gradient(135deg, #065f46, #059669); color: #fff; box-shadow: 0 6px 22px rgba(5,150,105,0.35); }
        .reorder-btn.loading::after {
          content: ''; position: absolute; top: 0; left: -100%;
          width: 60%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent);
          animation: shimmer 1s infinite;
        }
        @keyframes shimmer { to { left: 160%; } }
        @keyframes spin2 { to { transform: rotate(360deg); } }
        .spinner { width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin2 0.7s linear infinite; display: inline-block; }

        /* desc card */
        .desc-card {
          background: #fff;
          border-radius: 20px;
          border: 1.5px solid #ede8e3;
          box-shadow: 0 4px 20px rgba(111,52,20,0.06);
          padding: 22px 24px;
        }
        .desc-title {
          font-size: 0.82rem; font-weight: 800; color: #3b1a08;
          margin-bottom: 10px;
          background: linear-gradient(135deg, #3b1a08, #6F3414);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }
      `}</style>

      <div className="pd-wrap" style={{ maxWidth: "860px", margin: "0 auto", padding: "8px", display: "flex", flexDirection: "column", gap: "20px" }}>

        {/* Back */}
        <div className={`fu ${visible ? "show" : ""}`}>
          <Link to="/inventory" className="back-link">
            <FaArrowLeft size={11} /> Back to Inventory
          </Link>
        </div>

        {/* Main Card */}
        <div className={`main-card fu d1 ${visible ? "show" : ""}`}>

          {/* Image */}
          <div className="img-pane">
            <span className={`stock-badge ${isLow ? "low" : "ok"}`}>
              {isLow ? "⚠ Low Stock" : "✓ In Stock"}
            </span>
            <img src={product.img} alt={product.name} className="product-img" />
          </div>

          {/* Content */}
          <div className="content-pane">
            <div>
              <div className="cat-chip">
                <FaCoffee size={10} /> {product.cat}
              </div>
              <h2 className="prod-name">{product.name}</h2>

              <div style={{ marginBottom: "20px" }}>
                <div className="detail-row">
                  <span className="detail-label">Supplier / Brand</span>
                  <span className="detail-value">{product.brand}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Quality Rating</span>
                  <span style={{ display: "flex", alignItems: "center", gap: "5px", fontWeight: 700 }}>
                    <FiStar size={13} color="#f59e0b" fill="#f59e0b" />
                    <span style={{ color: "#b07d30", fontWeight: 800 }}>{product.rating}</span>
                  </span>
                </div>
                <div className="detail-row" style={{ flexDirection: "column", alignItems: "flex-start", gap: "8px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
                    <span className="detail-label">Warehouse Stock</span>
                    <span className={`detail-value`} style={{ color: isLow ? "#dc2626" : "#059669" }}>
                      {product.qty} / {product.min * 2} {product.unit}
                    </span>
                  </div>
                  <div className="stock-bar-bg" style={{ width: "100%" }}>
                    <div
                      className="stock-bar-fill"
                      style={{
                        width: visible ? `${stockPct}%` : "0%",
                        background: isLow
                          ? "linear-gradient(90deg, #ef4444, #f97316)"
                          : "linear-gradient(90deg, #059669, #10b981)",
                      }}
                    />
                  </div>
                  <span style={{ fontSize: "0.68rem", color: isLow ? "#dc2626" : "#059669", fontWeight: 700 }}>
                    {isLow ? `⚠ Below minimum (min: ${product.min} ${product.unit})` : `✓ Sufficient (min: ${product.min} ${product.unit})`}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <div className="price-box">
                <p className="price-label">Estimated Base Cost</p>
                <span className="price-value">Rp {product.price.toLocaleString("id-ID")}</span>
                <span style={{ fontSize: "0.72rem", color: "#b09070", fontWeight: 500 }}> / {product.unit}</span>
              </div>

              <button
                className={`reorder-btn ${reordered ? "success" : reordering ? "loading" : "idle"}`}
                onClick={handleReorder}
                disabled={reordering}
              >
                {reordering ? (
                  <><span className="spinner" /> Processing reorder...</>
                ) : reordered ? (
                  <><FiCheckCircle size={14} /> Restock Requested!</>
                ) : (
                  <><FaBoxes size={13} /> Reorder Restock</>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className={`desc-card fu d2 ${visible ? "show" : ""}`}>
          <p className="desc-title">📋 Item Specifications & Usage</p>
          <p style={{ fontSize: "0.83rem", color: "#7a5a40", lineHeight: 1.7, margin: 0 }}>
            {product.desc} Material logistics and sorting strictly controlled under active food safety guidelines at Coffee & Bakery HQ.
          </p>
        </div>

      </div>
    </>
  );
}
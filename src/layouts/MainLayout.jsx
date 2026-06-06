import { 
  FiCoffee, FiGrid, FiShoppingBag, FiLayers, 
  FiSettings, FiTag, FiFileText, FiWifi, FiBell
} from "react-icons/fi";
import { Link, Outlet, useLocation, Navigate } from "react-router-dom";

// PERBAIKAN 1: Mengubah path Dashboard ke "/dashboard" dan Reports ke "/analytics" agar kembar dengan App.jsx
const menuItems = [
  { path: "/dashboard",  name: "Dashboard",  icon: FiGrid,        section: null },
  { path: "/products",   name: "Products",   icon: FiCoffee,      section: "MANAGEMENT" },
  { path: "/orders",     name: "Orders",     icon: FiShoppingBag, section: null },
  { path: "/inventory",  name: "Inventory",  icon: FiLayers,      section: null },
  { path: "/analytics",  name: "Analytics",  icon: FiFileText,    section: "INSIGHTS" }, // Disamakan dengan /analytics
  { path: "/promotions", name: "Promotions", icon: FiTag,         section: null },
];

export default function MainLayout() {
  const location = useLocation();

  // PERBAIKAN 2: Proteksi Halaman (Auth Guard)
  // Memastikan pengguna tidak bisa bypass langsung via URL jika belum login
  const token = localStorage.getItem("token");
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Menentukan menu aktif berdasarkan pathname URL saat ini
  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + "/");

  // Mengambil nama halaman untuk Breadcrumb
  const currentPage = [...menuItems, { path: "/settings", name: "Settings" }]
    .find((m) => isActive(m.path))?.name ?? "Dashboard";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        .ml-root {
          display: flex; min-height: 100vh;
          background: #f7f2ee;
          font-family: 'Plus Jakarta Sans', sans-serif;
        }

        /* ───────── SIDEBAR ───────── */
        @keyframes sbIn {
          from { opacity: 0; transform: translateX(-22px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes logoFloat {
          0%,100% { transform: translateY(0) rotate(0deg); }
          50%      { transform: translateY(-3px) rotate(-7deg); }
        }
        @keyframes dotBlink {
          0%,100% { opacity: 1; } 50% { opacity: 0.25; }
        }
        @keyframes goldShimmer {
          from { background-position: 0% center; }
          to   { background-position: 200% center; }
        }
        @keyframes navIn {
          from { opacity: 0; transform: translateX(-10px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes shimmerPass {
          to { transform: translateX(300%); }
        }
        @keyframes pulseGlow {
          0%,100% { box-shadow: 0 0 0 0 rgba(245,158,11,0.3); }
          50%      { box-shadow: 0 0 0 5px rgba(245,158,11,0); }
        }

        .sb {
          width: 240px; min-height: 100vh; flex-shrink: 0;
          display: flex; flex-direction: column;
          position: fixed; top: 0; left: 0; bottom: 0;
          background: linear-gradient(175deg, #5c2508 0%, #3d1a08 45%, #1e0c03 100%);
          overflow: hidden;
          animation: sbIn 0.55s cubic-bezier(.34,1.1,.64,1) both;
          z-index: 20;
        }

        .sb-noise {
          position: absolute; inset: 0; pointer-events: none; z-index: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.035'/%3E%3C/svg%3E");
          background-size: 160px; opacity: 0.7;
        }
        .sb-blob { position: absolute; border-radius: 50%; pointer-events: none; z-index: 0; }
        .sb-blob-1 { top:-70px; right:-60px; width:210px; height:210px; background:radial-gradient(circle,rgba(245,158,11,0.18) 0%,transparent 70%); }
        .sb-blob-2 { bottom:60px; left:-55px; width:190px; height:190px; background:radial-gradient(circle,rgba(180,70,15,0.22) 0%,transparent 70%); }
        .sb-blob-3 { top:42%; left:55%; transform:translate(-50%,-50%); width:130px; height:130px; background:radial-gradient(circle,rgba(245,158,11,0.07) 0%,transparent 70%); }

        .sb-inner { position:relative; z-index:1; display:flex; flex-direction:column; flex:1; min-height:0; }

        .sb-logo { padding: 20px 16px 14px; border-bottom: 1px solid rgba(255,255,255,0.07); }
        .sb-logo-icon {
          width:42px; height:42px; border-radius:14px; flex-shrink:0;
          background: linear-gradient(135deg,#f59e0b,#d97706);
          box-shadow: 0 4px 16px rgba(245,158,11,0.45);
          display:flex; align-items:center; justify-content:center;
          animation: logoFloat 3.8s ease-in-out infinite;
        }
        .sb-logo-title { font-size:0.92rem; font-weight:900; color:#fff; line-height:1.15; letter-spacing:-0.01em; }
        .sb-logo-gold {
          font-size:0.92rem; font-weight:900; line-height:1.15;
          background: linear-gradient(90deg,#fbbf24,#fde68a,#f59e0b,#fde68a,#fbbf24);
          background-size:200%; -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text;
          animation: goldShimmer 3s linear infinite;
        }

        .sb-store {
          margin: 12px 12px 0;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 14px; padding: 11px 12px;
          display: flex; align-items: center; gap: 10px;
          backdrop-filter: blur(4px);
        }
        .sb-avatar {
          width:34px; height:34px; border-radius:10px; flex-shrink:0;
          background: linear-gradient(135deg,#92400e,#6F3414);
          border: 1.5px solid rgba(245,158,11,0.3);
          display:flex; align-items:center; justify-content:center;
          font-size:0.88rem;
        }
        .sb-store-name { font-size:0.76rem; font-weight:800; color:#fff; }
        .sb-store-status { display:flex; align-items:center; gap:5px; margin-top:3px; }
        .sb-dot { width:6px; height:6px; border-radius:50%; background:#34d399; animation:dotBlink 2s ease-in-out infinite; flex-shrink:0; }
        .sb-open { font-size:0.61rem; font-weight:700; color:#6ee7b7; letter-spacing:0.05em; text-transform: uppercase; }

        .sb-nav { padding: 12px 10px; display:flex; flex-direction:column; gap:2px; flex:1; }
        .sb-section-label {
          font-size:0.57rem; font-weight:900; letter-spacing:0.14em;
          color:rgba(255,255,255,0.25); text-transform:uppercase;
          padding: 10px 8px 5px;
        }
        .sb-link {
          display:flex; align-items:center; gap:10px;
          border-radius:12px; padding:9px 10px;
          text-decoration:none; font-size:0.82rem; font-weight:600;
          color:rgba(255,255,255,0.48);
          position:relative; overflow:hidden;
          transition: color 0.2s, background 0.2s;
          animation: navIn 0.45s ease both;
        }
        .sb-link:hover { color:rgba(255,255,255,0.9); background:rgba(255,255,255,0.06); }
        .sb-link::after {
          content:''; position:absolute; top:0; left:-120%;
          width:50%; height:100%;
          background:linear-gradient(90deg,transparent,rgba(255,255,255,0.07),transparent);
          pointer-events:none;
        }
        .sb-link:hover::after { animation:shimmerPass 0.55s ease forwards; }
        .sb-link.active {
          color:#fff;
          background:linear-gradient(90deg,rgba(245,158,11,0.2),rgba(245,158,11,0.05));
          border-left:2.5px solid #f59e0b;
          animation: pulseGlow 2.8s ease-in-out infinite, navIn 0.45s ease both;
        }
        .sb-icon {
          width:28px; height:28px; border-radius:8px; flex-shrink:0;
          display:flex; align-items:center; justify-content:center;
          transition:background 0.2s, box-shadow 0.2s;
        }
        .sb-icon.active { background:linear-gradient(135deg,#f59e0b,#d97706); box-shadow:0 3px 10px rgba(245,158,11,0.5); }
        .sb-link-dot { margin-left:auto; width:5px; height:5px; border-radius:50%; background:#f59e0b; box-shadow:0 0 6px #f59e0b; flex-shrink:0; }

        .sb-div { height:1px; margin:0 10px; background:linear-gradient(90deg,transparent,rgba(255,255,255,0.12),transparent); }

        .sb-bottom { position:relative; z-index:1; padding:10px 10px 16px; }
        .sb-sys {
          display:flex; align-items:center; gap:7px;
          padding:7px 10px; border-radius:10px;
          background:rgba(255,255,255,0.04);
          margin-bottom:8px;
        }
        .sb-sys-label { font-size:0.66rem; font-weight:700; color:rgba(255,255,255,0.3); }
        .sb-sys-val   { font-size:0.66rem; font-weight:800; color:#6ee7b7; margin-left:auto; }

        /* ───────── MAIN ───────── */
        .ml-main { flex:1; padding-left:240px; display:flex; flex-direction:column; min-height:100vh; }

        .ml-header {
          position:sticky; top:0; z-index:10;
          background:rgba(255,255,255,0.82); backdrop-filter:blur(14px);
          border-bottom:1.5px solid #ede8e3;
          padding:0 28px;
          height:60px;
          display:flex; align-items:center; justify-content:space-between;
          box-shadow:0 2px 14px rgba(111,52,20,0.06);
        }
        .ml-breadcrumb { display:flex; align-items:center; gap:8px; }
        .ml-breadcrumb-home { font-size:0.75rem; font-weight:600; color:#b09070; text-decoration:none; }
        .ml-breadcrumb-home:hover { color:#6F3414; }
        .ml-breadcrumb-sep { font-size:0.75rem; color:#d4c4b4; }
        .ml-breadcrumb-cur {
          font-size:0.8rem; font-weight:800;
          background:linear-gradient(135deg,#3b1a08,#6F3414);
          -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text;
        }

        .ml-header-right { display:flex; align-items:center; gap:10px; }

        .view-btn {
          background:linear-gradient(135deg,#3b1a08,#6F3414 60%,#a0522d);
          color:#fff; font-size:0.75rem; font-weight:800;
          padding:8px 16px; border-radius:11px; border:none; cursor:pointer;
          font-family:'Plus Jakarta Sans',sans-serif;
          box-shadow:0 4px 14px rgba(111,52,20,0.3);
          transition:opacity 0.2s, transform 0.15s;
        }
        .view-btn:hover { opacity:0.88; transform:translateY(-1px); }

        .notif-btn {
          width:36px; height:36px; border-radius:10px; border:1.5px solid #ede8e3;
          background:#fff; display:flex; align-items:center; justify-content:center;
          cursor:pointer; color:#9a7860; transition:all 0.2s;
          position:relative;
        }
        .notif-btn:hover { border-color:#6F3414; color:#6F3414; }
        .notif-pip {
          position:absolute; top:7px; right:7px; width:7px; height:7px;
          border-radius:50%; background:#f59e0b;
          border:1.5px solid #fff;
          animation:dotBlink 2s ease-in-out infinite;
        }

        .ml-content { flex:1; padding:28px; max-width:1280px; width:100%; margin:0 auto; }
      `}</style>

      <div className="ml-root">
        {/* ───── SIDEBAR ───── */}
        <aside className="sb">
          <div className="sb-noise"/>
          <div className="sb-blob sb-blob-1"/><div className="sb-blob sb-blob-2"/><div className="sb-blob sb-blob-3"/>

          <div className="sb-inner">
            {/* Logo */}
            <div className="sb-logo">
              <div style={{display:"flex",alignItems:"center",gap:"12px"}}>
                <div className="sb-logo-icon"><FiCoffee size={20} color="#fff"/></div>
                <div>
                  <p className="sb-logo-title">Coffee &amp;</p>
                  <p className="sb-logo-gold">Bakery HQ</p>
                </div>
              </div>
            </div>

            {/* Store badge */}
            <div className="sb-store">
              <div className="sb-avatar">☕</div>
              <div>
                <p className="sb-store-name">Senopati Branch</p>
                <div className="sb-store-status">
                  <span className="sb-dot"/>
                  <span className="sb-open">OPEN NOW</span>
                </div>
              </div>
            </div>

            {/* Nav */}
            <nav className="sb-nav">
              {menuItems.map(({path, name, icon: Icon, section}, i) => {
                const active = isActive(path);
                return (
                  <div key={path}>
                    {section && <p className="sb-section-label">{section}</p>}
                    <Link
                      to={path}
                      className={`sb-link${active?" active":""}`}
                      style={{animationDelay:`${i*55+120}ms`}}
                    >
                      <span className={`sb-icon${active?" active":""}`}>
                        <Icon size={14} color={active?"#fff":"rgba(255,255,255,0.48)"}/>
                      </span>
                      <span>{name}</span>
                      {active && <span className="sb-link-dot"/>}
                    </Link>
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Bottom */}
          <div className="sb-div"/>
          <div className="sb-bottom">
            <div className="sb-sys">
              <FiWifi size={11} color="rgba(255,255,255,0.3)"/>
              <span className="sb-sys-label">System</span>
              <span className="sb-sys-val">● Online</span>
            </div>
            {(() => {
              const active = location.pathname === "/settings";
              return (
                <Link to="/settings" className={`sb-link${active?" active":""}`}>
                  <span className={`sb-icon${active?" active":""}`}>
                    <FiSettings size={14} color={active?"#fff":"rgba(255,255,255,0.48)"}/>
                  </span>
                  <span>Settings</span>
                  {active && <span className="sb-link-dot"/>}
                </Link>
              );
            })()}
          </div>
        </aside>

        {/* ───── MAIN ───── */}
        <div className="ml-main">
          {/* Header */}
          <header className="ml-header">
            <div className="ml-breadcrumb">
              <Link to="/dashboard" className="ml-breadcrumb-home">Home</Link>
              <span className="ml-breadcrumb-sep">/</span>
              <span className="ml-breadcrumb-cur">{currentPage}</span>
            </div>
            <div className="ml-header-right">
              <button className="notif-btn">
                <FiBell size={15}/>
                <span className="notif-pip"/>
              </button>
              <button className="view-btn">📇 View Client Store</button>
            </div>
          </header>

          {/* Page content */}
          <main className="ml-content">
            <Outlet/>
          </main>
        </div>
      </div>
    </>
  );
}
import { NavLink, Link, Outlet, useLocation, Navigate, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { 
  FiGrid, FiCoffee, FiShoppingCart, FiPackage, 
  FiBarChart2, FiSettings, FiMail, FiUsers, FiBell, FiClock,
  FiMenu, FiX, FiClipboard, FiLogOut
} from "react-icons/fi";

export default function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // 1. Ambil data user & role dari LocalStorage
  const token = localStorage.getItem("token");
  const userData = JSON.parse(localStorage.getItem("user") || "{}");
  const userRole = userData.role || "user"; // Default ke 'user' jika tidak terdefinisi

  // 2. State untuk Kontrol Hamburger Menu Sidebar (Default tertutup untuk user biasa)
  const [isSidebarOpen, setIsSidebarOpen] = useState(userRole !== "user");

  // Otomatis tutup sidebar di HP/User jika rute berpindah
  useEffect(() => {
    if (userRole === "user") {
      setIsSidebarOpen(false);
    }
  }, [location.pathname, userRole]);

  // Auth Guard
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // 3. ALGORITMA DINAMIS: Filter Menu Berdasarkan Peran (Role) Pengguna
  let menuItems = [];

  if (userRole === "user") {
    // ─── MENU UNTUK CUSTOMER ───
    menuItems = [
      { path: "/dashboard", name: "Dashboard & Katalog", icon: FiGrid, section: "MAIN" },
      { path: "/orders", name: "Pemesanan (Ordering)", icon: FiCoffee, section: "BELANJA" },
      { path: "/history", name: "Riwayat Pesanan", icon: FiClipboard, section: "RIWAYAT" },
      { path: "/promotions", name: "Promotions", icon: FiMail, section: "MARKETING" },
      { path: "/settings", name: "Settings", icon: FiSettings, section: "MANAGEMENT" },
    ];
  } else if (userRole === "admin") {
    // ─── MENU UNTUK ADMIN TERBATAS ───
    menuItems = [
      { path: "/dashboard", name: "Dashboard Admin", icon: FiGrid, section: "UTAMA" },
      { path: "/ordermanagement", name: "Antrean Pesanan", icon: FiClock, section: "MANAJEMEN" },
      { path: "/orders", name: "Order Kasir", icon: FiShoppingCart, section: null },
      { path: "/inventory", name: "Inventory", icon: FiPackage, section: null },
    ];
  } else {
    // ─── MENU UNTUK SUPERADMIN / OWNER (Akses Penuh Seperti Semula) ───
    menuItems = [
      { path: "/dashboard", name: "Dashboard Admin", icon: FiGrid, section: null },
      { path: "/products", name: "Products", icon: FiCoffee, section: "MANAGEMENT" },
      { path: "/inventory", name: "Inventory", icon: FiPackage, section: null },
      { path: "/promotions", name: "Promotions", icon: FiMail, section: "MARKETING" },
      { path: "/usermanagement", name: "Management Akun", icon: FiUsers, section: "MARKETING" },
    ];
  }

  // Fungsi Logout Aman
  const handleLogout = () => {
    localStorage.clear();
    navigate("/login", { replace: true });
  };

  const isPathActive = (path) => 
    location.pathname === path || location.pathname.startsWith(path + "/");

  const currentPage = [...menuItems, { path: "/settings", name: "Settings" }]
    .find((m) => isPathActive(m.path))?.name ?? "Dashboard";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght=400;500;600;700;800;900&display=swap');
        *, *::before, *::after { box-sizing: border-box; }

        .ml-root {
          display: flex; min-height: 100vh; background: #f7f2ee;
          font-family: 'Plus Jakarta Sans', sans-serif; overflow-x: hidden;
        }

        /* ───────── SIDEBAR TRANSITION MODS ───────── */
        .sb {
          width: 240px; min-height: 100vh; flex-shrink: 0;
          display: flex; flex-direction: column;
          position: fixed; top: 0; left: 0; bottom: 0;
          background: linear-gradient(175deg, #5c2508 0%, #3d1a08 45%, #1e0c03 100%);
          overflow: hidden; z-index: 99;
          transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          transform: ${isSidebarOpen ? "translateX(0)" : "translateX(-100%)"};
        }

        /* Jika layar desktop dan usernya admin/superadmin, paksa sidebar selalu menetap */
        @media (min-width: 1024px) {
          .sb {
            transform: ${userRole === "user" ? (isSidebarOpen ? "translateX(0)" : "translateX(-100%)") : "translateX(0)"};
          }
        }

        .sb-noise { position: absolute; inset: 0; pointer-events: none; z-index: 0; background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.035'/%3E%3C/svg%3E"); background-size: 160px; opacity: 0.7; }
        .sb-blob { position: absolute; border-radius: 50%; pointer-events: none; z-index: 0; }
        .sb-blob-1 { top:-70px; right:-60px; width:210px; height:210px; background:radial-gradient(circle,rgba(245,158,11,0.18) 0%,transparent 70%); }
        .sb-blob-2 { bottom:60px; left:-55px; width:190px; height:190px; background:radial-gradient(circle,rgba(180,70,15,0.22) 0%,transparent 70%); }

        .sb-inner { position:relative; z-index:1; display:flex; flex-direction:column; flex:1; min-height:0; }
        .sb-logo { padding: 20px 16px 14px; border-bottom: 1px solid rgba(255,255,255,0.07); display: flex; align-items: center; justify-content: space-between; }
        .sb-logo-icon { width:42px; height:42px; border-radius:14px; flex-shrink:0; background: linear-gradient(135deg,#f59e0b,#d97706); display:flex; align-items:center; justify-content:center; }
        .sb-logo-title { font-size:0.92rem; font-weight:900; color:#fff; line-height:1.15; }
        .sb-logo-gold { font-size:0.92rem; font-weight:900; line-height:1.15; background: linear-gradient(90deg,#fbbf24,#fde68a,#f59e0b); -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text; }
        
        .close-sb-btn { background: none; border: none; color: rgba(255,255,255,0.5); cursor: pointer; display: none; }
        @media (max-width: 1023px) { .close-sb-btn { display: block; } }

        .sb-store { margin: 12px 12px 0; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); border-radius: 14px; padding: 11px 12px; display: flex; align-items: center; gap: 10px; }
        .sb-avatar { width:34px; height:34px; border-radius:10px; flex-shrink:0; background: linear-gradient(135deg,#92400e,#6F3414); border: 1.5px solid rgba(245,158,11,0.3); display:flex; align-items:center; justify-content:center; font-size:0.88rem; }
        .sb-store-name { font-size:0.76rem; font-weight:800; color:#fff; }
        
        .sb-nav { padding: 12px 10px; display:flex; flex-direction:column; gap:2px; flex:1; overflow-y: auto; }
        .sb-section-label { font-size:0.57rem; font-weight:900; letter-spacing:0.14em; color:rgba(255,255,255,0.25); text-transform:uppercase; padding: 10px 8px 5px; }
        .sb-link { display:flex; align-items:center; gap:10px; border-radius:12px; padding:9px 10px; text-decoration:none; font-size:0.82rem; font-weight:600; color:rgba(255,255,255,0.48); transition: all 0.2s; }
        .sb-link:hover { color:rgba(255,255,255,0.9); background:rgba(255,255,255,0.06); }
        .sb-link.active { color:#fff; background:linear-gradient(90deg,rgba(245,158,11,0.2),rgba(245,158,11,0.05)); border-left:2.5px solid #f59e0b; }
        .sb-icon { width:28px; height:28px; border-radius:8px; flex-shrink:0; display:flex; align-items:center; justify-content:center; }
        .sb-icon.active { background:linear-gradient(135deg,#f59e0b,#d97706); }

        /* ───────── MAIN CONTENT AREA MODS ───────── */
        .ml-main { 
          flex:1; 
          padding-left: ${userRole === "user" ? "0px" : (isSidebarOpen ? "240px" : "0px")}; 
          display:flex; flex-direction:column; min-height:100vh;
          transition: padding 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        @media (min-width: 1024px) {
          .ml-main { padding-left: ${userRole === "user" ? "0px" : "240px"}; }
        }

        .ml-header {
          position:sticky; top:0; z-index:10; background:rgba(255,255,255,0.82); backdrop-filter:blur(14px);
          border-bottom:1.5px solid #ede8e3; padding:0 24px; height:60px;
          display:flex; align-items:center; justify-content:space-between;
          box-shadow:0 2px 14px rgba(111,52,20,0.06);
        }

        .hamburger-btn {
          background: #3d1a08; color: white; border: none; 
          width: 36px; height: 36px; border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; margin-right: 14px; transition: background 0.2s;
        }
        .hamburger-btn:hover { background: #f59e0b; }

        /* Sembunyikan tombol hamburger di desktop jika login sebagai manajemen */
        @media (min-width: 1024px) {
          .hamburger-btn { display: ${userRole === "user" ? "flex" : "none"}; }
        }

        .ml-breadcrumb { display:flex; align-items:center; gap:8px; }
        .ml-breadcrumb-home { font-size:0.75rem; font-weight:600; color:#b09070; text-decoration:none; }
        .ml-breadcrumb-cur { font-size:0.8rem; font-weight:800; color: #6F3414; }

        .ml-header-right { display:flex; align-items:center; gap:10px; }
        .notif-btn { width:36px; height:36px; border-radius:10px; border:1.5px solid #ede8e3; background:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer; color:#9a7860; position:relative; }
        .logout-btn { background: #fff; border: 1.5px solid #fca5a5; color: #dc2626; padding: 8px 12px; border-radius: 10px; font-size: 0.75rem; font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 6px; transition: all 0.2s; }
        .logout-btn:hover { background: #fef2f2; }

        .ml-content { flex:1; padding:24px; max-width:1280px; width:100%; margin:0 auto; }
        
        /* Overlay latar gelap saat sidebar terbuka di HP */
        .sidebar-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 90; backdrop-filter: blur(2px); }
      `}</style>

      <div className="ml-root">
        {/* Latar Belakang Redup Khusus saat Sidebar Terbuka di HP */}
        {isSidebarOpen && (
          <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
        )}

        {/* ───── SIDEBAR ───── */}
        <aside className="sb">
          <div className="sb-noise"/>
          <div className="sb-blob sb-blob-1"/><div className="sb-blob sb-blob-2"/>

          <div className="sb-inner">
            {/* Logo */}
            <div className="sb-logo">
              <div style={{display:"flex",alignItems:"center",gap:"12px"}}>
                <div className="sb-logo-icon"><FiCoffee size={20} color="#fff"/></div>
                <div>
                  <p className="sb-logo-title">Coffee &amp;</p>
                  <p className="sb-logo-gold">
                    {userRole === "user" ? "Client Portal" : userRole === "admin" ? "Bakery Staff" : "Bakery HQ"}
                  </p>
                </div>
              </div>
              <button className="close-sb-btn" onClick={() => setIsSidebarOpen(false)}>
                <FiX size={20} />
              </button>
            </div>

            {/* Identitas Pengguna Aktif */}
            <div className="sb-store">
              <div className="sb-avatar">👤</div>
              <div>
                <p className="sb-store-name" style={{fontSize: "0.82rem"}}>{userData.name || "User Kedai"}</p>
                <p style={{fontSize: "0.6rem", color: "#f59e0b", fontWeight: "bold", textTransform: "uppercase", margin: "2px 0 0 0"}}>
                  🏷️ Role: {userRole}
                </p>
              </div>
            </div>

            {/* Navigasi filtered menu */}
            <nav className="sb-nav">
              {menuItems.map(({path, name, icon: Icon, section}, i) => {
                const active = isPathActive(path);
                return (
                  <div key={`${path}-${i}`}>
                    {section && <p className="sb-section-label">{section}</p>}
                    <NavLink
                      to={path}
                      end={path === "/dashboard"}
                      className={`sb-link${active ? " active" : ""}`}
                    >
                      <span className={`sb-icon${active ? " active" : ""}`}>
                        <Icon size={14} color={active ? "#fff" : "rgba(255,255,255,0.48)"}/>
                      </span>
                      <span>{name}</span>
                    </NavLink>
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Bagian Bawah Sidebar */}
          <div className="sb-bottom">
            <button className="sb-link" onClick={handleLogout} style={{width: "100%", background: "rgba(220,38,38,0.15)", color: "#fca5a5", border: "none", cursor: "pointer"}}>
              <span className="sb-icon"><FiLogOut size={14} color="#fca5a5"/></span>
              <span>Keluar (Logout)</span>
            </button>
          </div>
        </aside>

        {/* ───── MAIN AREA ───── */}
        <div className="ml-main">
          {/* Header */}
          <header className="ml-header">
            <div style={{display: "flex", alignItems: "center"}}>
              {/* Tombol Hamburger Menu Dinamis */}
              <button className="hamburger-btn" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
                {isSidebarOpen ? <FiX size={18} /> : <FiMenu size={18} />}
              </button>

              <div className="ml-breadcrumb">
                <Link to="/dashboard" className="ml-breadcrumb-home">Home</Link>
                <span style={{fontSize:"0.75rem", color:"#d4c4b4"}}>/</span>
                <span className="ml-breadcrumb-cur">{currentPage}</span>
              </div>
            </div>

            <div className="ml-header-right">
              <button className="notif-btn"><FiBell size={15}/></button>
              <button className="logout-btn" onClick={handleLogout}><FiLogOut size={13}/> Keluar</button>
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
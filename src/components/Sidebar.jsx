// import { NavLink } from "react-router-dom";
// import { FiGrid, FiCoffee, FiShoppingCart, FiPackage, FiBarChart2, FiSettings, FiMail, FiUsers, FiWifi } from "react-icons/fi";

// const navItems = [
//   { to: "/dashboard",  icon: FiGrid,         label: "Dashboard",       section: null },
//   { to: "/analytics",  icon: FiBarChart2,    label: "Analytics",       section: "OVERVIEW" },
//   { to: "/products",   icon: FiCoffee,       label: "Products",        section: "MANAGEMENT" },
//   { to: "/orders",     icon: FiShoppingCart, label: "Smart POS Kasir", section: null },
//   { to: "/customers",  icon: FiUsers,        label: "Customers",       section: null },
//   { to: "/inventory",  icon: FiPackage,      label: "Inventory",       section: null },
//   { to: "/promotions", icon: FiMail,         label: "Promotions",      section: "MARKETING" },
// ];

// export default function Sidebar() {
//   return (
//     <>
//       <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght=400;500;600;700;800;900&display=swap');

//         @keyframes sidebarIn {
//           from { opacity: 0; transform: translateX(-24px); }
//           to   { opacity: 1; transform: translateX(0); }
//         }
//         @keyframes logoFloat {
//           0%, 100% { transform: translateY(0px) rotate(0deg); }
//           50%       { transform: translateY(-3px) rotate(-8deg); }
//         }
//         @keyframes navIn {
//           from { opacity: 0; transform: translateX(-12px); }
//           to   { opacity: 1; transform: translateX(0); }
//         }
//         @keyframes pulseGlow {
//           0%, 100% { box-shadow: 0 0 0 0 rgba(245,158,11,0.35); }
//           50%       { box-shadow: 0 0 0 5px rgba(245,158,11,0); }
//         }
//         @keyframes dotBlink {
//           0%, 100% { opacity: 1; } 50% { opacity: 0.3; }
//         }
//         @keyframes shimmer {
//           to { transform: translateX(200%); }
//         }

//         .sb {
//           font-family: 'Plus Jakarta Sans', sans-serif;
//           width: 240px;
//           min-height: 100vh;
//           display: flex;
//           flex-direction: column;
//           justify-content: space-between;
//           padding: 0;
//           position: relative;
//           overflow: hidden;
//           background: linear-gradient(175deg, #5c2508 0%, #3d1a08 40%, #1e0c03 100%);
//           animation: sidebarIn 0.55s cubic-bezier(.34,1.1,.64,1) both;
//         }

//         .sb-noise {
//           position: absolute; inset: 0; pointer-events: none; z-index: 0;
//           background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
//           background-size: 160px;
//           opacity: 0.6;
//         }
//         .sb-blob1 {
//           position: absolute; top: -60px; right: -60px;
//           width: 200px; height: 200px; border-radius: 50%;
//           background: radial-gradient(circle, rgba(245,158,11,0.18) 0%, transparent 70%);
//           pointer-events: none; z-index: 0;
//         }
//         .sb-blob2 {
//           position: absolute; bottom: 80px; left: -50px;
//           width: 180px; height: 180px; border-radius: 50%;
//           background: radial-gradient(circle, rgba(180,80,20,0.2) 0%, transparent 70%);
//           pointer-events: none; z-index: 0;
//         }
//         .sb-blob3 {
//           position: absolute; top: 45%; left: 50%;
//           width: 120px; height: 120px; border-radius: 50%;
//           transform: translate(-50%,-50%);
//           background: radial-gradient(circle, rgba(245,158,11,0.06) 0%, transparent 70%);
//           pointer-events: none; z-index: 0;
//         }

//         .sb-inner { position: relative; z-index: 1; display: flex; flex-direction: column; flex: 1; }

//         .sb-logo {
//           padding: 20px 16px 16px;
//           border-bottom: 1px solid rgba(255,255,255,0.07);
//           margin-bottom: 4px;
//         }
//         .sb-logo-icon {
//           width: 42px; height: 42px; border-radius: 14px; flex-shrink: 0;
//           background: linear-gradient(135deg, #f59e0b, #d97706);
//           box-shadow: 0 4px 16px rgba(245,158,11,0.45);
//           display: flex; align-items: center; justify-content: center;
//           animation: logoFloat 3.8s ease-in-out infinite;
//         }
//         .sb-logo-text-main  { color: #fff; font-size: 0.92rem; font-weight: 900; line-height: 1.1; letter-spacing: -0.01em; }
//         .sb-logo-text-gold  {
//           font-size: 0.92rem; font-weight: 900; line-height: 1.1;
//           background: linear-gradient(90deg, #fbbf24, #fde68a, #fbbf24);
//           background-size: 200%;
//           -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
//           animation: shimmer 3s linear infinite;
//         }

//         .store-badge {
//           margin: 12px 16px 0;
//           background: rgba(255,255,255,0.06);
//           border: 1px solid rgba(255,255,255,0.1);
//           border-radius: 14px;
//           padding: 11px 13px;
//           display: flex; align-items: center; gap: 10px;
//           backdrop-filter: blur(6px);
//         }
//         .store-avatar {
//           width: 34px; height: 34px; border-radius: 10px; flex-shrink: 0;
//           background: linear-gradient(135deg, #92400e, #6F3414);
//           border: 1.5px solid rgba(245,158,11,0.3);
//           display: flex; align-items: center; justify-content: center;
//           font-size: 0.85rem;
//         }
//         .store-name { font-size: 0.76rem; font-weight: 800; color: #fff; line-height: 1.2; }
//         .store-status { display: flex; align-items: center; gap: 5px; margin-top: 3px; }
//         .store-dot { width: 6px; height: 6px; border-radius: 50%; background: #34d399; animation: dotBlink 2s ease-in-out infinite; flex-shrink: 0; }
//         .store-open { font-size: 0.62rem; font-weight: 700; color: #6ee7b7; letter-spacing: 0.05em; }

//         .sb-nav { padding: 14px 10px; display: flex; flex-direction: column; gap: 2px; flex: 1; }

//         .nav-section-label {
//           font-size: 0.57rem; font-weight: 900; letter-spacing: 0.14em;
//           color: rgba(255,255,255,0.28); text-transform: uppercase;
//           padding: 10px 8px 5px; margin-top: 4px;
//         }

//         .nav-link {
//           display: flex; align-items: center; gap: 10px;
//           border-radius: 12px; padding: 9px 10px;
//           text-decoration: none; font-size: 0.82rem; font-weight: 600;
//           color: rgba(255,255,255,0.5);
//           position: relative; overflow: hidden;
//           transition: color 0.2s, background 0.2s;
//           animation: navIn 0.45s ease both;
//         }
//         .nav-link:hover { color: rgba(255,255,255,0.9); background: rgba(255,255,255,0.06); }

//         .nav-link::after {
//           content: '';
//           position: absolute; top: 0; left: -120%;
//           width: 60%; height: 100%;
//           background: linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent);
//           transition: none;
//           pointer-events: none;
//         }
//         .nav-link:hover::after { animation: shimmer 0.6s ease forwards; }

//         .nav-link.active {
//           color: #fff;
//           background: linear-gradient(90deg, rgba(245,158,11,0.2), rgba(245,158,11,0.06));
//           border-left: 2.5px solid #f59e0b;
//           animation: pulseGlow 2.8s ease-in-out infinite, navIn 0.45s ease both;
//         }

//         .nav-icon-wrap {
//           width: 28px; height: 28px; border-radius: 8px; flex-shrink: 0;
//           display: flex; align-items: center; justify-content: center;
//           transition: background 0.2s, box-shadow 0.2s;
//         }
//         .nav-icon-active {
//           background: linear-gradient(135deg, #f59e0b, #d97706);
//           box-shadow: 0 3px 10px rgba(245,158,11,0.5);
//         }

//         .nav-dot {
//           margin-left: auto; width: 5px; height: 5px; border-radius: 50%;
//           background: #f59e0b; box-shadow: 0 0 6px #f59e0b;
//           flex-shrink: 0;
//         }

//         .sb-divider {
//           height: 1px; margin: 0 10px;
//           background: linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent);
//         }

//         .sb-bottom { padding: 12px 10px 16px; }

//         .sb-online {
//           display: flex; align-items: center; gap: 7px;
//           padding: 8px 10px; border-radius: 10px;
//           background: rgba(255,255,255,0.04);
//           margin-bottom: 8px;
//         }
//         .sb-online-text { font-size: 0.67rem; font-weight: 700; color: rgba(255,255,255,0.35); }
//         .sb-online-val  { font-size: 0.67rem; font-weight: 800; color: #6ee7b7; margin-left: auto; }
//       `}</style>

//       <div className="sb">
//         <div className="sb-noise" />
//         <div className="sb-blob1" /><div className="sb-blob2" /><div className="sb-blob3" />

//         <div className="sb-inner">
//           {/* ── Logo ── */}
//           <div className="sb-logo">
//             <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
//               <div className="sb-logo-icon">
//                 <FiCoffee size={20} color="#fff" />
//               </div>
//               <div>
//                 <p className="sb-logo-text-main">Coffee &amp;</p>
//                 <p className="sb-logo-text-gold">Bakery HQ</p>
//               </div>
//             </div>
//           </div>

//           {/* ── Store Badge ── */}
//           <div className="store-badge">
//             <div className="store-avatar">☕</div>
//             <div>
//               <p className="store-name">Senopati Branch</p>
//               <div className="store-status">
//                 <span className="store-dot" />
//                 <span className="store-open">OPEN NOW</span>
//               </div>
//             </div>
//           </div>

//           {/* ── Navigation ── */}
//           <nav className="sb-nav">
//             {navItems.map(({ to, icon: Icon, label, section }, i) => (
//               <div key={to}>
//                 {section && <p className="nav-section-label">{section}</p>}
//                 <NavLink
//                   to={to}
//                   end={to === "/dashboard"}
//                   className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
//                   style={{ animationDelay: `${i * 55 + 120}ms` }}
//                 >
//                   {({ isActive }) => (
//                     <>
//                       <span className={`nav-icon-wrap${isActive ? " nav-icon-active" : ""}`}>
//                         <Icon size={14} color={isActive ? "#fff" : "rgba(255,255,255,0.5)"} />
//                       </span>
//                       <span>{label}</span>
//                       {isActive && <span className="nav-dot" />}
//                     </>
//                   )}
//                 </NavLink>
//               </div>
//             ))}
//           </nav>
//         </div>

//         {/* ── Bottom ── */}
//         <div style={{ position: "relative", zIndex: 1 }}>
//           <div className="sb-divider" />
//           <div className="sb-bottom">
//             {/* Online Status Chip */}
//             <div className="sb-online">
//               <FiWifi size={12} color="rgba(255,255,255,0.35)" />
//               <span className="sb-online-text">System Status</span>
//               <span className="sb-online-val">● Online</span>
//             </div>

//             {/* Settings */}
//             <NavLink
//               to="/settings"
//               className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
//             >
//               {({ isActive }) => (
//                 <>
//                   <span className={`nav-icon-wrap${isActive ? " nav-icon-active" : ""}`}>
//                     <FiSettings size={14} color={isActive ? "#fff" : "rgba(255,255,255,0.5)"} />
//                   </span>
//                   <span>Settings</span>
//                   {isActive && <span className="nav-dot" />}
//                 </>
//               )}
//             </NavLink>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }
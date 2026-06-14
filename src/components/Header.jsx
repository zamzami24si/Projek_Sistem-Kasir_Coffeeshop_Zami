import { useState, useEffect } from "react";
import { FaBell, FaSearch, FaTimes } from "react-icons/fa";
import { FcAreaChart } from "react-icons/fc";
import { SlSettings } from "react-icons/sl";

export default function Header() {
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [settingsSpin, setSettingsSpin] = useState(false);
    const [bellShake, setBellShake] = useState(false);

    // Auto-shake bell on mount
    useEffect(() => {
        const t = setTimeout(() => setBellShake(true), 800);
        const t2 = setTimeout(() => setBellShake(false), 1600);
        return () => { clearTimeout(t); clearTimeout(t2); };
    }, []);

    // Close modal on Escape
    useEffect(() => {
        const handler = (e) => { if (e.key === "Escape") setIsSearchOpen(false); };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, []);

    const handleSettings = () => {
        setSettingsSpin(true);
        setTimeout(() => setSettingsSpin(false), 600);
    };

    return (
        <>
            <style>{`
                @keyframes headerSlideDown {
                    from { opacity: 0; transform: translateY(-16px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                @keyframes bellShake {
                    0%,100% { transform: rotate(0deg); }
                    15%     { transform: rotate(18deg); }
                    30%     { transform: rotate(-16deg); }
                    45%     { transform: rotate(12deg); }
                    60%     { transform: rotate(-8deg); }
                    75%     { transform: rotate(4deg); }
                }
                @keyframes spinOnce {
                    from { transform: rotate(0deg); }
                    to   { transform: rotate(360deg); }
                }
                @keyframes badgePop {
                    0%   { transform: scale(0); }
                    70%  { transform: scale(1.2); }
                    100% { transform: scale(1); }
                }
                @keyframes modalIn {
                    from { opacity: 0; transform: scale(0.95) translateY(-12px); }
                    to   { opacity: 1; transform: scale(1) translateY(0); }
                }
                @keyframes overlayIn {
                    from { opacity: 0; backdrop-filter: blur(0px); }
                    to   { opacity: 1; backdrop-filter: blur(8px); }
                }
                .header-wrap {
                    animation: headerSlideDown 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
                }
                .bell-shake {
                    animation: bellShake 0.8s ease both;
                }
                .settings-spin {
                    animation: spinOnce 0.6s cubic-bezier(.34,1.56,.64,1) both;
                }
                .badge-pop {
                    animation: badgePop 0.4s 1s cubic-bezier(.34,1.56,.64,1) both;
                }
                .modal-overlay {
                    animation: overlayIn 0.3s ease both;
                }
                .modal-card {
                    animation: modalIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) both;
                }
                .search-bar-trigger {
                    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
                }
                .search-bar-trigger:hover {
                    border-color: rgba(245, 158, 11, 0.5) !important;
                    box-shadow: 0 0 15px rgba(245, 158, 11, 0.15);
                    background: rgba(255, 255, 255, 0.95) !important;
                }
                .search-bar-trigger:hover .search-icon-inner {
                    transform: scale(1.15) rotate(-10deg);
                    color: #b45309;
                }
                .search-icon-inner {
                    transition: transform 0.2s, color 0.2s;
                }
                .icon-btn {
                    position: relative;
                    transition: transform 0.2s, color 0.2s, background-color 0.2s;
                }
                .icon-btn:hover {
                    transform: translateY(-2px);
                    background-color: rgba(251, 191, 36, 0.15);
                    color: #b45309 !important;
                }
                .avatar-ring {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }
                .avatar-ring:hover {
                    box-shadow: 0 0 0 3px #fbbf24, 0 4px 14px rgba(251, 191, 36, 0.4);
                    transform: scale(1.05);
                }
            `}</style>

            <div className="header-wrap flex justify-between items-center p-3 px-5 rounded-2xl border border-white/30 shadow-xl"
                style={{
                    background: "rgba(255, 255, 255, 0.82)",
                    backdropFilter: "blur(12px)",
                    boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.06)"
                }}
            >
                {/* ── Search Trigger ──────────────────────────────────── */}
                <div
                    onClick={() => setIsSearchOpen(true)}
                    className="search-bar-trigger cursor-pointer flex items-center justify-between rounded-xl px-4 py-2 w-64 border border-stone-200/60 transition-all"
                    style={{
                        background: "rgba(245, 245, 244, 0.6)",
                    }}
                >
                    <span className="text-xs font-bold tracking-wide text-stone-400 select-none">Cari Transaksi / Menu...</span>
                    <FaSearch className="search-icon-inner text-stone-400" size={13} />
                </div>

                {/* ── Right Icons ─────────────────────────────────────── */}
                <div className="flex items-center gap-4">

                    {/* Bell */}
                    <button
                        className={`icon-btn w-9 h-9 flex items-center justify-center rounded-xl text-stone-600 hover:text-amber-800 text-lg ${bellShake ? "bell-shake" : ""}`}
                        onClick={() => { setBellShake(true); setTimeout(() => setBellShake(false), 800); }}
                        title="Notifications"
                    >
                        <FaBell size={16} />
                        <span
                            className="badge-pop absolute -top-1 -right-1 text-white text-[9px] font-black rounded-full w-4 h-4 flex items-center justify-center border border-white"
                            style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}
                        >
                            50
                        </span>
                    </button>

                    {/* Chart */}
                    <button className="icon-btn w-9 h-9 flex items-center justify-center rounded-xl text-lg" title="Analytics">
                        <FcAreaChart size={20} />
                    </button>

                    {/* Settings */}
                    <button
                        className={`icon-btn w-9 h-9 flex items-center justify-center rounded-xl text-stone-600 hover:text-amber-800 text-lg ${settingsSpin ? "settings-spin" : ""}`}
                        onClick={handleSettings}
                        title="Settings"
                    >
                        <SlSettings size={16} />
                    </button>

                    {/* Divider */}
                    <div className="w-px h-6 bg-stone-300/60" />

                    {/* Profile */}
                    <div className="flex items-center gap-3 cursor-pointer group">
                        <div className="text-right hidden sm:block">
                            <p className="text-[10px] font-extrabold text-stone-400 uppercase tracking-widest leading-none">Welcome back</p>
                            <p className="text-sm font-black tracking-tight leading-tight mt-1"
                                style={{ background: "linear-gradient(90deg, #b45309, #f59e0b)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
                            >
                                M. Zamzami
                            </p>
                        </div>
                        <img
                            src="/Img/foto1a.jpg"
                            alt="Profile"
                            className="avatar-ring w-9 h-9 rounded-full object-cover border border-amber-300/50 bg-stone-100"
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150";
                            }}
                        />
                    </div>
                </div>
            </div>

            {/* ── Search Modal (Glassmorphism Modal) ──────────────────────────────────────────── */}
            {isSearchOpen && (
                <div
                    className="modal-overlay fixed inset-0 z-50 flex items-start justify-center pt-28 px-4"
                    style={{ background: "rgba(15, 10, 5, 0.4)" }}
                    onClick={(e) => { if (e.target === e.currentTarget) setIsSearchOpen(false); }}
                >
                    <div
                        className="modal-card bg-white/95 backdrop-blur-xl w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden border border-white/40"
                    >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-stone-100/80">
                            <div className="flex items-center gap-2">
                                <FaSearch className="text-amber-700 animate-pulse" size={14} />
                                <h3 className="font-black text-stone-800 tracking-tight text-base">Pencarian Cepat</h3>
                            </div>
                            <button
                                onClick={() => setIsSearchOpen(false)}
                                className="w-7 h-7 rounded-lg flex items-center justify-center text-stone-400 hover:text-red-500 hover:bg-red-50 transition-all"
                            >
                                <FaTimes size={13} />
                            </button>
                        </div>

                        {/* Input */}
                        <div className="px-6 py-5">
                            <div className="relative">
                                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={13} />
                                <input
                                    className="w-full pl-10 pr-4 py-3 text-sm rounded-xl border border-stone-200 outline-none transition-all text-stone-800 bg-stone-50/50 focus:bg-white focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 font-medium"
                                    placeholder="Ketik menu kopi, nama pelanggan, atau ID nota..."
                                    autoFocus
                                />
                            </div>

                            {/* Quick tags */}
                            <div className="flex flex-wrap gap-1.5 mt-4">
                                {["Kopi Gula Aren", "Order #1024", "Matcha Latte", "Pelanggan Baru"].map((tag) => (
                                    <button
                                        key={tag}
                                        className="text-xxs font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg border border-stone-200 text-stone-500 hover:border-amber-500 hover:text-amber-800 hover:bg-amber-50 transition-all"
                                    >
                                        {tag}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Footer hint */}
                        <div className="px-6 pb-4 flex items-center gap-1.5 text-xxs font-bold text-stone-400">
                            <kbd className="bg-stone-100 text-stone-500 px-1.5 py-0.5 rounded border border-stone-200 font-mono shadow-sm">Esc</kbd>
                            <span>untuk menutup halaman</span>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
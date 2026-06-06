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
                    from { opacity: 0; transform: translateY(-12px); }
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
                    from { opacity: 0; transform: scale(0.94) translateY(-8px); }
                    to   { opacity: 1; transform: scale(1) translateY(0); }
                }
                @keyframes overlayIn {
                    from { opacity: 0; }
                    to   { opacity: 1; }
                }
                .header-wrap {
                    animation: headerSlideDown 0.5s ease both;
                }
                .bell-shake {
                    animation: bellShake 0.8s ease both;
                }
                .settings-spin {
                    animation: spinOnce 0.5s cubic-bezier(.34,1.56,.64,1) both;
                }
                .badge-pop {
                    animation: badgePop 0.4s 1s cubic-bezier(.34,1.56,.64,1) both;
                }
                .modal-overlay {
                    animation: overlayIn 0.2s ease both;
                }
                .modal-card {
                    animation: modalIn 0.25s cubic-bezier(.34,1.2,.64,1) both;
                }
                .search-bar-trigger:hover .search-icon-inner {
                    transform: scale(1.15) rotate(-10deg);
                    color: #92400e;
                }
                .search-icon-inner {
                    transition: transform 0.2s, color 0.2s;
                }
                .icon-btn {
                    position: relative;
                    transition: transform 0.18s, color 0.18s;
                }
                .icon-btn:hover {
                    transform: translateY(-2px);
                }
                .avatar-ring:hover {
                    box-shadow: 0 0 0 3px #f59e0b, 0 2px 12px rgba(245,158,11,0.3);
                }
                .avatar-ring {
                    transition: box-shadow 0.25s;
                }
            `}</style>

            <div className="header-wrap flex justify-between items-center p-3 pr-4 rounded-2xl border border-stone-100 shadow-md"
                style={{
                    background: "linear-gradient(to right, #ffffff, #fffbf5)",
                    boxShadow: "0 2px 16px rgba(120,80,40,0.07)"
                }}
            >
                {/* ── Search Trigger ──────────────────────────────────── */}
                <div
                    onClick={() => setIsSearchOpen(true)}
                    className="search-bar-trigger cursor-pointer flex items-center justify-between rounded-xl px-4 py-2.5 w-64 border transition-all duration-200"
                    style={{
                        background: "linear-gradient(135deg, #fafaf9, #f5f0ea)",
                        borderColor: "#e7e0d8",
                    }}
                >
                    <span className="text-sm text-stone-400 select-none">Search Here...</span>
                    <FaSearch className="search-icon-inner text-stone-400" />
                </div>

                {/* ── Right Icons ─────────────────────────────────────── */}
                <div className="flex items-center gap-5">

                    {/* Bell */}
                    <button
                        className={`icon-btn relative text-stone-500 hover:text-amber-700 text-xl ${bellShake ? "bell-shake" : ""}`}
                        onClick={() => { setBellShake(true); setTimeout(() => setBellShake(false), 800); }}
                        title="Notifications"
                    >
                        <FaBell />
                        <span
                            className="badge-pop absolute -top-2 -right-2 text-white text-[9px] font-black rounded-full w-4 h-4 flex items-center justify-center"
                            style={{ background: "linear-gradient(135deg,#ef4444,#dc2626)" }}
                        >
                            50
                        </span>
                    </button>

                    {/* Chart */}
                    <button className="icon-btn text-xl" title="Analytics">
                        <FcAreaChart />
                    </button>

                    {/* Settings */}
                    <button
                        className={`icon-btn text-stone-500 hover:text-amber-700 text-xl ${settingsSpin ? "settings-spin" : ""}`}
                        onClick={handleSettings}
                        title="Settings"
                    >
                        <SlSettings />
                    </button>

                    {/* Divider */}
                    <div className="w-px h-8 bg-gradient-to-b from-transparent via-stone-200 to-transparent" />

                    {/* Profile */}
                    <div className="flex items-center gap-3 cursor-pointer group">
                        <div className="text-right hidden sm:block">
                            <p className="text-[11px] text-stone-400 leading-none">Welcome back</p>
                            <p className="text-sm font-black text-stone-700 leading-tight mt-0.5"
                                style={{ background: "linear-gradient(90deg,#92400e,#d97706)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
                            >
                                M. Zamzami
                            </p>
                        </div>
                        <img
                            src="/Img/foto1a.jpg"
                            alt="Profile"
                            className="avatar-ring w-10 h-10 rounded-full object-cover border-2 border-amber-200"
                        />
                    </div>
                </div>
            </div>

            {/* ── Search Modal ──────────────────────────────────────────── */}
            {isSearchOpen && (
                <div
                    className="modal-overlay fixed inset-0 z-50 flex items-start justify-center pt-24 px-4"
                    style={{ background: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)" }}
                    onClick={(e) => { if (e.target === e.currentTarget) setIsSearchOpen(false); }}
                >
                    <div
                        className="modal-card bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden"
                        style={{ boxShadow: "0 24px 60px rgba(0,0,0,0.2)" }}
                    >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-stone-100">
                            <div className="flex items-center gap-2">
                                <FaSearch className="text-amber-600" size={14} />
                                <h3 className="font-black text-stone-800">Quick Search</h3>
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
                                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-300" size={13} />
                                <input
                                    className="w-full pl-10 pr-4 py-3.5 text-sm rounded-xl border border-stone-200 outline-none transition-all text-stone-700 bg-stone-50 focus:bg-white focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                                    placeholder="Cari menu, nama pelanggan, atau order ID..."
                                    autoFocus
                                />
                            </div>

                            {/* Quick tags */}
                            <div className="flex flex-wrap gap-2 mt-3">
                                {["Kopi Gula Aren", "Order #1024", "Matcha Latte", "Pelanggan Baru"].map((tag) => (
                                    <button
                                        key={tag}
                                        className="text-xs font-semibold px-3 py-1 rounded-full border border-stone-200 text-stone-500 hover:border-amber-400 hover:text-amber-700 hover:bg-amber-50 transition-all"
                                    >
                                        {tag}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Footer hint */}
                        <div className="px-6 pb-4 flex items-center gap-1 text-xs text-stone-300">
                            <kbd className="bg-stone-100 text-stone-400 px-1.5 py-0.5 rounded text-[10px] font-mono">Esc</kbd>
                            <span>to close</span>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
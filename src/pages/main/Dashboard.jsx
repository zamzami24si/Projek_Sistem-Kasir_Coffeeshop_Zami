import React, { useEffect, useRef, useState } from "react";
import { FiTrendingUp, FiShoppingBag, FiUsers, FiDollarSign, FiArrowUpRight } from "react-icons/fi";

// ─── Animated Counter Hook ───────────────────────────────────────────────────
function useCountUp(target, duration = 1200, start = false) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime = null;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setValue(Math.floor(ease * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return value;
}

// ─── Stat Card Component ──────────────────────────────────────────────────────
function StatCard({ title, value, suffix, prefix, change, changeLabel, icon: Icon, gradient, iconBg, iconColor, delay }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);
  const counted = useCountUp(value, 1400, visible);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="relative overflow-hidden rounded-2xl p-6 shadow-md border border-white/60 backdrop-blur-sm"
      style={{
        background: "white",
        animationDelay: `${delay}ms`,
        animation: "slideUp 0.6s ease both",
      }}
    >
      {/* Gradient accent top-left blob */}
      <div
        className="absolute -top-6 -left-6 w-24 h-24 rounded-full opacity-20 blur-2xl pointer-events-none"
        style={{ background: gradient }}
      />

      <div className="relative flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-widest text-stone-400">{title}</p>
          <h3 className="text-3xl font-black text-stone-800 tabular-nums">
            {prefix}{typeof value === "number" ? counted.toLocaleString("id-ID") : value}{suffix}
          </h3>
          {change && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              <FiArrowUpRight size={11} /> {change}
              <span className="font-normal text-stone-400">{changeLabel}</span>
            </span>
          )}
        </div>
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm flex-shrink-0"
          style={{ background: iconBg }}
        >
          <Icon className={iconColor} size={20} />
        </div>
      </div>
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function Dashboard() {
  const [barsVisible, setBarsVisible] = useState(false);
  const chartRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setBarsVisible(true); },
      { threshold: 0.2 }
    );
    if (chartRef.current) observer.observe(chartRef.current);
    return () => observer.disconnect();
  }, []);

  const revenueData = [
    { month: "Jan", omzet: "Rp 12,0M", value: 12, max: 28.5 },
    { month: "Feb", omzet: "Rp 15,0M", value: 15, max: 28.5 },
    { month: "Mar", omzet: "Rp 18,0M", value: 18, max: 28.5 },
    { month: "Apr", omzet: "Rp 14,0M", value: 14, max: 28.5 },
    { month: "Mei", omzet: "Rp 22,0M", value: 22, max: 28.5 },
    { month: "Jun", omzet: "Rp 28,5M", value: 28.5, max: 28.5 },
  ];

  const topProducts = [
    { name: "Kopi Gula Aren",   sales: 420, pct: 100 },
    { name: "Croissant Almond", sales: 310, pct: 74  },
    { name: "Iced Americano",   sales: 250, pct: 60  },
    { name: "Matcha Latte",     sales: 190, pct: 45  },
    { name: "Cafe Latte",       sales: 140, pct: 33  },
  ];

  const stats = [
    {
      title: "Total Revenue",
      value: 28.5,
      prefix: "Rp ",
      suffix: "M",
      change: "+14.2%",
      changeLabel: " bulan ini",
      icon: FiDollarSign,
      gradient: "linear-gradient(135deg,#f59e0b,#d97706)",
      iconBg: "linear-gradient(135deg,#fef3c7,#fde68a)",
      iconColor: "text-amber-600",
      delay: 0,
    },
    {
      title: "Orders",
      value: 1310,
      prefix: "",
      suffix: "",
      change: "+8.4%",
      changeLabel: " minggu ini",
      icon: FiShoppingBag,
      gradient: "linear-gradient(135deg,#3b82f6,#6366f1)",
      iconBg: "linear-gradient(135deg,#eff6ff,#e0e7ff)",
      iconColor: "text-blue-600",
      delay: 100,
    },
    {
      title: "Customers",
      value: 482,
      prefix: "",
      suffix: "",
      change: "+21.5%",
      changeLabel: " pelanggan baru",
      icon: FiUsers,
      gradient: "linear-gradient(135deg,#10b981,#059669)",
      iconBg: "linear-gradient(135deg,#ecfdf5,#d1fae5)",
      iconColor: "text-emerald-600",
      delay: 200,
    },
    {
      title: "Conversion Rate",
      value: 64.8,
      prefix: "",
      suffix: "%",
      change: null,
      changeLabel: "Dari promo WhatsApp",
      icon: FiTrendingUp,
      gradient: "linear-gradient(135deg,#8b5cf6,#a855f7)",
      iconBg: "linear-gradient(135deg,#f5f3ff,#ede9fe)",
      iconColor: "text-violet-600",
      delay: 300,
    },
  ];

  return (
    <>
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes growBar {
          from { transform: scaleY(0); }
          to   { transform: scaleY(1); }
        }
        @keyframes growWidth {
          from { width: 0; }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        .bar-anim {
          transform-origin: bottom;
          animation: growBar 0.7s cubic-bezier(.34,1.56,.64,1) both;
        }
        .width-anim {
          animation: growWidth 0.9s cubic-bezier(.34,1.2,.64,1) both;
        }
        .tooltip-glass {
          opacity: 0;
          transform: translateY(4px);
          transition: opacity 0.2s, transform 0.2s;
        }
        .bar-col:hover .tooltip-glass {
          opacity: 1;
          transform: translateY(0);
        }
        .bar-col:hover .bar-fill {
          filter: brightness(1.1);
        }
      `}</style>

      <div className="space-y-8">

        {/* ── HEADER ─────────────────────────────────────────────────────────── */}
        <div style={{ animation: "fadeIn 0.5s ease both" }}>
          <div className="flex items-center gap-3">
            <div
              className="w-1.5 h-8 rounded-full"
              style={{ background: "linear-gradient(to bottom, #f59e0b, #92400e)" }}
            />
            <div>
              <h1 className="text-2xl font-black text-stone-800 tracking-tight">Executive Dashboard</h1>
              <p className="text-sm text-stone-400 mt-0.5">
                Ringkasan performa bisnis &amp; analitik Kedai Kopi &amp; Bakery
              </p>
            </div>
          </div>
        </div>

        {/* ── STAT CARDS ─────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {stats.map((s, i) => <StatCard key={i} {...s} />)}
        </div>

        {/* ── CHARTS ROW ─────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* CHART 1 — Sales Trend (vertical bars) */}
          <div
            ref={chartRef}
            className="lg:col-span-2 bg-white border border-stone-100 rounded-2xl shadow-md p-6 flex flex-col"
            style={{ animation: "slideUp 0.6s 0.3s ease both" }}
          >
            <div className="mb-5">
              <h2 className="text-lg font-black text-stone-800">Sales Trend Analytics</h2>
              <p className="text-xs text-stone-400 mt-0.5">Pertumbuhan omzet semester pertama tahun ini</p>
            </div>

            {/* Y-axis labels + bars */}
            <div className="flex-1 relative">
              {/* Horizontal guide lines */}
              {[100, 75, 50, 25, 0].map((pct) => (
                <div
                  key={pct}
                  className="absolute w-full flex items-center gap-2"
                  style={{ bottom: `${pct}%`, left: 0 }}
                >
                  <span className="text-[10px] text-stone-300 w-8 text-right select-none">
                    {pct === 0 ? "0" : `${Math.round((pct / 100) * 28.5)}M`}
                  </span>
                  <div className="flex-1 border-t border-dashed border-stone-100" />
                </div>
              ))}

              {/* Bars */}
              <div className="absolute inset-0 pl-10 flex items-end justify-around pb-0">
                {revenueData.map((d, i) => {
                  const heightPct = (d.value / d.max) * 100;
                  return (
                    <div key={i} className="bar-col flex flex-col items-center gap-2 relative w-14">
                      {/* Tooltip */}
                      <div className="tooltip-glass absolute -top-9 bg-white border border-stone-200 text-stone-800 text-xs font-bold py-1 px-2 rounded-lg shadow-md whitespace-nowrap z-10">
                        {d.omzet}
                      </div>
                      {/* Bar */}
                      <div
                        className="bar-fill w-8 rounded-t-xl bar-anim"
                        style={{
                          height: `${heightPct * 1.8}px`,
                          background: `linear-gradient(to top, #92400e, #f59e0b)`,
                          boxShadow: "0 4px 16px rgba(245,158,11,0.25)",
                          animationDelay: barsVisible ? `${i * 80}ms` : "9999s",
                        }}
                      />
                      <span className="text-[11px] font-bold text-stone-400">{d.month}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* CHART 2 — Top 5 Best Seller (horizontal bars) */}
          <div
            className="bg-white border border-stone-100 rounded-2xl shadow-md p-6 flex flex-col"
            style={{ animation: "slideUp 0.6s 0.4s ease both" }}
          >
            <div className="mb-5">
              <h2 className="text-lg font-black text-stone-800">Top 5 Best Seller</h2>
              <p className="text-xs text-stone-400 mt-0.5">Menu dengan volume order tertinggi</p>
            </div>

            <div className="flex-1 flex flex-col justify-center space-y-5">
              {topProducts.map((p, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-stone-700">
                    <span>{p.name}</span>
                    <span className="text-stone-400">{p.sales} pcs</span>
                  </div>
                  <div className="w-full bg-stone-100 h-3 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full width-anim"
                      style={{
                        width: `${p.pct}%`,
                        background: `linear-gradient(90deg, #92400e ${100 - p.pct}%, #f59e0b)`,
                        animationDelay: barsVisible ? `${i * 100 + 300}ms` : "9999s",
                        boxShadow: "0 2px 8px rgba(245,158,11,0.3)",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
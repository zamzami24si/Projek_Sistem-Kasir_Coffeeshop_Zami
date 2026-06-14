import React, { useState, useEffect } from "react";
import {
  FiSearch, FiShoppingCart, FiUser, FiUserCheck, FiSmartphone,
  FiPlus, FiMinus, FiCheckCircle, FiClock, FiZap, FiLoader, FiPrinter,
  FiDollarSign, FiGrid, FiCreditCard, FiLogOut, FiAward, FiX, FiEye, FiGift
} from "react-icons/fi";
import { supabase } from "../../lib/supabaseClient";

// ─── Menu Item Card ───────────────────────────────────────────────────────────
function MenuCard({ menu, onAdd, addedId, delay }) {
  const justAdded = addedId === menu.id;
  
  if (menu.is_available === false) return null;

  return (
    <div
      onClick={() => onAdd(menu)}
      className="menu-card relative rounded-2xl overflow-hidden cursor-pointer flex flex-col"
      style={{
        animationDelay: `${delay}ms`,
        border: justAdded ? "1.5px solid #f59e0b" : "1.5px solid #f0e4d0",
        boxShadow: justAdded
          ? "0 0 0 3px rgba(245,158,11,0.2), 0 8px 24px rgba(120,60,20,0.12)"
          : "0 2px 10px rgba(120,60,20,0.06)",
        transition: "box-shadow 0.2s, border-color 0.25s, transform 0.2s",
        background: "white",
      }}
    >
      <div className="relative h-28 overflow-hidden">
        <img
          src={menu.image_url || "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=300"}
          alt={menu.name}
          className="menu-img w-full h-full object-cover"
        />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(60,20,5,0.45) 0%, transparent 60%)" }} />
        <div
          className="absolute bottom-2 left-2 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full"
          style={{
            background: "rgba(255,255,255,0.18)",
            backdropFilter: "blur(6px)",
            border: "1px solid rgba(255,255,255,0.3)",
            color: "white",
          }}
        >
          {menu.category}
        </div>
      </div>
      <div className="p-3 flex-1 flex flex-col justify-between">
        <p className="font-black text-sm" style={{ color: "#3d1a08" }}>{menu.name}</p>
        <div className="flex items-center justify-between mt-2">
          <p className="text-xs font-black" style={{ color: "#d97706" }}>
            Rp {(menu.price || 0).toLocaleString("id-ID")}
          </p>
          <div
            className="w-6 h-6 rounded-lg flex items-center justify-center"
            style={{
              background: justAdded ? "linear-gradient(135deg,#059669,#047857)" : "linear-gradient(135deg,#f59e0b,#d97706)",
              boxShadow: "0 2px 8px rgba(245,158,11,0.3)",
            }}
          >
            {justAdded ? <FiCheckCircle size={12} className="text-white" /> : <FiPlus size={12} className="text-white" />}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Cart Item ────────────────────────────────────────────────────────────────
function CartItem({ item, onUpdate }) {
  return (
    <div className="cart-item flex items-center gap-3 p-3 rounded-xl" style={{ background: "#faf7f4", border: "1px solid #f0e4d0" }}>
      <img src={item.image_url || "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=300"} alt={item.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-black truncate" style={{ color: "#3d1a08" }}>{item.name}</p>
        <p className="text-[10px] font-bold" style={{ color: "#d97706" }}>Rp {(item.price * item.qty).toLocaleString("id-ID")}</p>
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <button onClick={() => onUpdate(item.id, -1)} className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: "#f0e8e0", color: "#7c3510" }}><FiMinus size={10} /></button>
        <span className="w-5 text-center font-black text-xs" style={{ color: "#3d1a08" }}>{item.qty}</span>
        <button onClick={() => onUpdate(item.id, 1)} className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)", color: "white" }}><FiPlus size={10} /></button>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Orders() {
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      try { return JSON.parse(savedUser); } catch (e) { return null; }
    }
    return null;
  });

  const [menuItems, setMenuItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [searchPhone, setSearchPhone] = useState("");
  
  const [selectedCustomer, setSelectedCustomer] = useState({ id: "GUEST", name: "Walk-in Customer", phone: "-", segment: "Regular" });
  
  const [recentOrders, setRecentOrders] = useState([]);
  const [addedId, setAddedId] = useState(null);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [activeMenuTab, setActiveMenuTab] = useState("All");
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentReceipt, setCurrentReceipt] = useState(null);
  const [shouldPrint, setShouldPrint] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState("Cash"); 
  const [cashReceived, setCashReceived] = useState("");
  const [showQrisModal, setShowQrisModal] = useState(false);

  // ─── STATE UNTUK MANAJEMEN VOUCHER CRM ───
  const [voucherInput, setVoucherInput] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [voucherError, setVoucherError] = useState("");
  const [voucherDiscount, setVoucherDiscount] = useState(0);

  const recipeBinder = {
    "Cappuccino": [{ ingredient: "Coffee Beans", qty: 15 }, { ingredient: "Milk Premium", qty: 150 }],
    "Artisan Bread": [{ ingredient: "Flour T65", qty: 250 }],
    "Croissant": [{ ingredient: "Flour T65", qty: 100 }, { ingredient: "Butter Premium", qty: 30 }],
    "Matcha Latte": [{ ingredient: "Matcha Powder", qty: 8 }, { ingredient: "Milk Premium", qty: 180 }],
    "Kopi Gula Aren": [{ ingredient: "Coffee Beans", qty: 18 }, { ingredient: "Gula Aren", qty: 30 }],
    "Pain au Choc": [{ ingredient: "Flour T65", qty: 110 }, { ingredient: "Dark Chocolate", qty: 25 }],
  };

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase.from("products").select("*").order("name", { ascending: true });
      if (error) throw error;
      setMenuItems(data || []);
    } catch (err) { console.error(err.message); }
  };

  const fetchRecentOrders = async () => {
    try {
      const { data, error } = await supabase
        .from("orders")
        .select(`
          id,
          total_price,
          status,
          payment_method,
          order_type,
          created_at,
          voucher_code,
          discount_amount,
          profiles(name),
          order_items(
            quantity,
            products(name)
          )
        `)
        .order("created_at", { ascending: false })
        .limit(10);

      if (error) throw error;

      const mappedOrders = (data || []).map(order => {
        const itemString = order.order_items && order.order_items.length > 0
          ? order.order_items.map(item => `${item.quantity}x ${item.products?.name || "Menu"}`).join(", ")
          : "Item tidak terinci";

        return {
          id: order.id,
          customer_name: order.profiles?.name || "Walk-in Customer",
          payment_method: order.payment_method || "Cash", 
          cashier_name: currentUser?.name || "Kasir",
          items_summary: itemString,
          total_price: order.total_price,
          created_at: order.created_at,
          voucher_code: order.voucher_code,
          discount_amount: order.discount_amount || 0,
          menu_id: order.menu_id,                  
          price_at_purchase: order.price_at_purchase 
        };
      });

      setRecentOrders(mappedOrders);
    } catch (err) { console.error("Gagal memuat riwayat database:", err.message); }
  };

  useEffect(() => {
    if (!currentUser) {
      window.location.href = "/login"; 
      return;
    }
    fetchProducts();
    fetchRecentOrders();

    if (currentUser.role === "user") {
      setSelectedCustomer({
        id: currentUser.id || "MEMBER",
        name: currentUser.name || "Pelanggan",
        phone: currentUser.phone || "-",
        segment: currentUser.membership_tier || "Regular",
      });
    }

    const ordersChannel = supabase
      .channel("live-orders-feed")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => {
        fetchRecentOrders();
      })
      .subscribe();

    return () => { supabase.removeChannel(ordersChannel); };
  }, [currentUser]);

  // Otomatis kalkulasi ulang nominal diskon voucher jika isi keranjang berubah
  useEffect(() => {
    if (appliedVoucher) {
      calculateVoucherDiscount(appliedVoucher, totalPrice);
    } else {
      setVoucherDiscount(0);
    }
  }, [cart]);

  // FIX BUG STRUK KOSONG: Menunggu DOM Struk selesai dirender sebelum memicu print browser
  useEffect(() => {
    if (shouldPrint && currentReceipt) {
      window.print();
      setShouldPrint(false); 
    }
  }, [shouldPrint, currentReceipt]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const handleSearchCustomer = async () => {
    if (!searchPhone.trim()) return;
    try {
      const { data, error } = await supabase.from("profiles").select("id, name, phone, role").eq("phone", searchPhone).maybeSingle();
      if (error) throw error;
      
      handleRemoveVoucher();

      if (data) {
        setSelectedCustomer({ id: data.id, name: data.name, phone: data.phone, segment: "Member Setia" });
      } else {
        setSelectedCustomer({ id: "GUEST", name: "Walk-in Customer", phone: "-", segment: "Regular" });
      }
    } catch (err) { console.error(err.message); }
  };

  const addToCart = (item) => {
    setAddedId(item.id);
    setTimeout(() => setAddedId(null), 700);
    setCart(prev => {
      const ex = prev.find(i => i.id === item.id);
      if (ex) return prev.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const updateCartQty = (id, amount) => {
    setCart(prev => prev.map(i => i.id === id ? { ...i, qty: i.qty + amount } : i).filter(i => i.qty > 0));
  };

  const handleReprintOrder = (order) => {
    setCurrentReceipt({ ...order, order_id: `ORD-${order.id}`, isReprint: true });
    setShouldPrint(true); 
  };

  // ─── LOGIKA KALKULASI HARGA & VOUCHER ───
  const totalPrice = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  
  const tierDiscountAmount = (() => {
    if (!selectedCustomer) return 0;
    if (selectedCustomer.segment === "VIP" || selectedCustomer.segment === "Silver") return totalPrice * 0.10;
    if (selectedCustomer.segment === "Churn Risk") return totalPrice * 0.15;
    return 0;
  })();

  const totalCombinedDiscount = tierDiscountAmount + voucherDiscount;
  const finalPrice = Math.max(0, totalPrice - totalCombinedDiscount);
  const changeAmount = cashReceived ? parseFloat(cashReceived) - finalPrice : 0;

  const handleApplyVoucher = async (e) => {
    e.preventDefault();
    setVoucherError("");

    if (!voucherInput.trim()) return;
    if (cart.length === 0) {
      setVoucherError("Masukkan item ke keranjang terlebih dahulu.");
      return;
    }

    try {
      const { data: voucher, error } = await supabase
        .from("vouchers")
        .select("*")
        .eq("code", voucherInput.trim().toUpperCase())
        .eq("is_active", true)
        .maybeSingle();

      if (error || !voucher) {
        setVoucherError("Kode voucher tidak terdaftar atau sudah dinonaktifkan.");
        return;
      }

      if (voucher.valid_until && new Date(voucher.valid_until) < new Date()) {
        setVoucherError("Masa berlaku voucher ini telah habis (Expired).");
        return;
      }

      if (totalPrice < (voucher.min_purchase || 0)) {
        setVoucherError(`Min. belanja untuk voucher ini adalah Rp ${(voucher.min_purchase).toLocaleString("id-ID")}`);
        return;
      }

      setAppliedVoucher(voucher);
      calculateVoucherDiscount(voucher, totalPrice);
      setVoucherError("");
    } catch (err) {
      setVoucherError("Gagal memvalidasi kode voucher.");
    }
  };

  const calculateVoucherDiscount = (voucher, currentSubtotal) => {
    let calculatedDisc = (currentSubtotal * (voucher.discount_percentage || 0)) / 100;
    if (voucher.max_discount && calculatedDisc > voucher.max_discount) {
      calculatedDisc = voucher.max_discount;
    }
    setVoucherDiscount(calculatedDisc);
  };

  const handleRemoveVoucher = () => {
    setAppliedVoucher(null);
    setVoucherDiscount(0);
    setVoucherInput("");
    setVoucherError("");
  };

  // ─── ACTIONS PEMBUATAN TRANSAKSI CHECKOUT ───
  const handleCheckout = async () => {
    if (cart.length === 0 || isProcessing) return;

    if (currentUser?.role !== "user" && paymentMethod === "Cash") {
      if (!cashReceived || parseFloat(cashReceived) < finalPrice) {
        alert("❌ Uang tunai belum diinput atau jumlahnya kurang!");
        return;
      }
    }
    
    setIsProcessing(true);
    try {
      const bahanKurang = [];
      for (const item of cart) {
        const ingredientsNeeded = recipeBinder[item.name];
        if (!ingredientsNeeded) continue;
        for (const ing of ingredientsNeeded) {
          const totalDeduction = ing.qty * item.qty;
          const { data: invData } = await supabase.from("inventory").select("qty").eq("name", ing.ingredient).maybeSingle();
          if (invData && invData.qty < totalDeduction) {
            bahanKurang.push({ menu: item.name, bahan: ing.ingredient });
          }
        }
      }

      if (bahanKurang.length > 0) {
        alert("❌ Maaf, stok bahan baku di dapur tidak cukup.");
        setIsProcessing(false);
        return; 
      }

      for (const item of cart) {
        const ingredientsNeeded = recipeBinder[item.name];
        if (ingredientsNeeded) {
          for (const ing of ingredientsNeeded) {
            const totalDeduction = ing.qty * item.qty;
            const { data: invData } = await supabase.from("inventory").select("qty").eq("name", ing.ingredient).maybeSingle();
            if (invData) {
              await supabase.from("inventory").update({ qty: Math.max(0, invData.qty - totalDeduction) }).eq("name", ing.ingredient);
            }
          }
        }
      }

      const orderPayload = {
        user_id: selectedCustomer.id === "GUEST" ? null : selectedCustomer.id, 
        total_price: finalPrice,
        subtotal: totalPrice,
        discount_amount: totalCombinedDiscount, 
        voucher_code: appliedVoucher ? appliedVoucher.code : null,
        status: currentUser?.role === "user" ? "pending" : "completed", 
        order_type: currentUser?.role === "user" ? "dine_in" : "take_away", 
        payment_method: paymentMethod,
        created_at: new Date().toISOString()
      };

      const { data: insertedOrder, error: orderError } = await supabase
        .from("orders")
        .insert([orderPayload])
        .select()
        .single();
        
      if (orderError) throw orderError;

      const orderItemsPayload = cart.map(item => ({
        order_id: insertedOrder.id,
        product_id: item.id,
        quantity: item.qty,
        price_at_purchase: item.price
      }));

      const { error: itemsError } = await supabase.from("order_items").insert(orderItemsPayload);
      if (itemsError) throw itemsError;

      const itemsSummaryString = cart.map(i => `${i.qty}x ${i.name}`).join(", ");
      const visualReceiptPayload = {
        order_id: `ORD-${insertedOrder.id}`,
        customer_name: selectedCustomer.name,
        items_summary: itemsSummaryString,
        total_price: finalPrice,
        payment_method: paymentMethod,
        cashier_name: currentUser?.name || "Kasir Utama",
        voucher_code: appliedVoucher ? appliedVoucher.code : null
      };

      setCart([]);
      setCashReceived("");
      setShowQrisModal(false);
      handleRemoveVoucher();
      setCheckoutSuccess(true);
      
      fetchRecentOrders();

      if (currentUser?.role !== "user") {
        setCurrentReceipt({ ...visualReceiptPayload, isReprint: false });
        setShouldPrint(true); 
      }

      setTimeout(() => setCheckoutSuccess(false), 3500);
    } catch (err) {
      alert("Gagal memproses transaksi: " + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!currentUser) return null;
  const filteredMenu = activeMenuTab === "All" ? menuItems : menuItems.filter(m => m.category === activeMenuTab);

  // ══════════════════════════════════════════════════════════════════════════════
  // RENDER INTERFACE CUSTOMER (Meja Mandiri)
  // ══════════════════════════════════════════════════════════════════════════════
  if (currentUser?.role === "user") {
    return (
      <div className="space-y-6 max-w-4xl mx-auto px-2 pb-24">
        <style>{`.menu-card { animation: menuCardIn 0.45s cubic-bezier(.34,1.1,.64,1) both; } .menu-card:hover { transform: translateY(-3px) scale(1.02); } @keyframes menuCardIn { from { opacity: 0; transform: scale(0.93) translateY(12px); } to { opacity: 1; transform: scale(1) translateY(0); } }`}</style>

        <div className="bg-gradient-to-r from-amber-950 to-stone-900 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden">
          <h1 className="text-2xl font-black">Hai, {currentUser?.name || "Pelanggan Setia"} ✨</h1>
          <p className="text-xs text-stone-300 mt-1">Silakan pilih pesanan meja mandiri langsung ke sistem kasir dapur.</p>
        </div>

        {checkoutSuccess && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl flex items-center gap-3">
            <FiCheckCircle className="text-emerald-600 flex-shrink-0" size={20} />
            <p className="text-xs font-black">Pesanan Berhasil dikirim! Silakan melakukan konfirmasi pembayaran di meja kasir. ☕</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <div className="flex justify-between items-center bg-white p-3 border rounded-2xl shadow-sm">
              <span className="text-xs font-black text-stone-800 tracking-wider uppercase">Daftar Menu Resto</span>
              <div className="flex gap-1">
                {["All", "Coffee", "Bakery"].map(tab => (
                  <button key={tab} onClick={() => setActiveMenuTab(tab)} className="px-3 py-1 rounded-lg text-[10px] font-black transition-all" style={{ background: activeMenuTab === tab ? "#7c3510" : "#f5ede4", color: activeMenuTab === tab ? "white" : "#7c5c40" }}>{tab}</button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {filteredMenu.map((menu, i) => <MenuCard key={menu.id} menu={menu} onAdd={addToCart} addedId={addedId} delay={i * 30} />)}
            </div>
          </div>

          {/* SIDEBAR KERANJANG CUSTOMER */}
          <div className="space-y-4">
            <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-md sticky top-4 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b">
                <span className="text-xs font-black text-stone-800 uppercase tracking-wider flex items-center gap-1"><FiShoppingCart /> Keranjang</span>
              </div>
              {cart.length === 0 ? (
                <p className="text-xs text-stone-400 text-center py-6">Keranjang kosong.</p>
              ) : (
                <>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {cart.map(item => <CartItem key={item.id} item={item} onUpdate={updateCartQty} />)}
                  </div>

                  {/* FORM INPUT VOUCHER CRM - SISI USER */}
                  <div className="pt-2 border-t border-stone-100 space-y-1.5">
                    <label className="text-[10px] font-black text-stone-500 uppercase flex items-center gap-1"><FiGift className="text-amber-700"/> Gunakan Voucher</label>
                    <form onSubmit={handleApplyVoucher} className="flex gap-1.5">
                      <input 
                        type="text" 
                        placeholder="KODE VOUCHER" 
                        value={voucherInput} 
                        onChange={e => setVoucherInput(e.target.value)}
                        disabled={!!appliedVoucher}
                        className="flex-1 px-2 py-1.5 text-[11px] border rounded-lg uppercase font-bold text-stone-800 outline-none focus:border-amber-700 bg-stone-50 disabled:bg-stone-100 disabled:text-stone-400"
                      />
                      {appliedVoucher ? (
                        <button type="button" onClick={handleRemoveVoucher} className="px-2.5 py-1.5 bg-rose-50 text-rose-600 border border-rose-200 font-bold text-[11px] rounded-lg">Batal</button>
                      ) : (
                        <button type="submit" className="px-3 py-1.5 bg-stone-800 text-white font-black text-[11px] rounded-lg">Klaim</button>
                      )}
                    </form>
                    {voucherError && <p className="text-[10px] text-rose-600 font-bold">{voucherError}</p>}
                    {appliedVoucher && <p className="text-[10px] text-emerald-700 font-bold">✓ Voucher "{appliedVoucher.code}" Aktif</p>}
                  </div>

                  {/* NOTA RINGKASAN PEMBAYARAN - SISI USER */}
                  <div className="pt-2 border-t text-xs space-y-1">
                    <div className="flex justify-between text-stone-500"><span>Subtotal:</span><span>Rp {totalPrice.toLocaleString("id-ID")}</span></div>
                    {tierDiscountAmount > 0 && <div className="flex justify-between text-stone-400 italic"><span>Diskon Tier ({selectedCustomer.segment}):</span><span>-Rp {tierDiscountAmount.toLocaleString("id-ID")}</span></div>}
                    {voucherDiscount > 0 && <div className="flex justify-between text-emerald-700 font-bold"><span>Potongan Voucher:</span><span>-Rp {voucherDiscount.toLocaleString("id-ID")}</span></div>}
                    <div className="flex justify-between font-black text-stone-900 pt-1 border-t border-dashed"><span>Total Bayar:</span><span>Rp {finalPrice.toLocaleString("id-ID")}</span></div>
                  </div>
                  <button onClick={handleCheckout} disabled={isProcessing} className="w-full py-2.5 bg-amber-800 text-white font-black text-xs rounded-xl">
                    {isProcessing ? "MENGIRIM..." : "PESAN SEKARANG VIA MEJA"}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════════
  // RENDER INTERFACE ADMIN (SMART POS KASIR)
  // ══════════════════════════════════════════════════════════════════════════════
  return (
    <>
      {/* ─── PERBAIKAN CSS STRUK KOSONG (VISIBILITY METHOD) ─── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght=700;900&display=swap');
        @keyframes pageIn { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
        .page-in { animation: pageIn 0.5s ease both; }
        .panel { background: white; border: 1px solid #f0e4d0; border-radius: 20px; box-shadow: 0 4px 20px rgba(120,60,20,0.07); }
        .panel-header { padding: 16px 20px 12px; border-bottom: 1px solid #f5ede4; display: flex; align-items: center; gap: 8px; }
        .panel-title { font-size: 11px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.1em; color: #7c5c40; }
        .thermal-receipt-container { display: none; }
        
        @media print {
          body * { 
            visibility: hidden; 
          }
          .thermal-receipt-container, .thermal-receipt-container * { 
            visibility: visible; 
            display: block !important;
          }
          .thermal-receipt-container {
            display: block !important; 
            position: absolute; 
            left: 0; 
            top: 0; 
            width: 58mm; 
            padding: 2mm;
            font-family: 'Courier New', Courier, monospace; 
            color: black; 
            background: white; 
            font-size: 11px; 
            line-height: 1.3;
          }
          .receipt-divider { border-top: 1px dashed black; margin: 6px 0; display: block !important; }
          .receipt-flex { display: flex !important; justify-content: space-between; }
        }
      `}</style>

      {/* 🧾 KERTAS STRUK THERMAL PRINTER */}
      {currentReceipt && (
        <div className="thermal-receipt-container">
          <div style={{ textAlign: "center", fontWeight: "bold", fontSize: "14px" }}>ARTISAN CAFE</div>
          <div style={{ textAlign: "center", fontSize: "10px" }}>Pekanbaru, Riau</div>
          {currentReceipt.isReprint && <div style={{ textAlign: "center", fontSize: "9px", fontWeight: "bold" }}>[ STRUK CETAK ULANG ]</div>}
          <div className="receipt-divider" />
          <div className="receipt-flex"><span>ID:</span> <span>{currentReceipt.order_id}</span></div>
          <div className="receipt-flex"><span>Kasir:</span> <span>{currentReceipt.cashier_name}</span></div>
          <div className="receipt-flex"><span>Metode:</span> <span>{currentReceipt.payment_method}</span></div>
          <div className="receipt-flex"><span>Pelanggan:</span> <span>{currentReceipt.customer_name}</span></div>
          {currentReceipt.voucher_code && <div className="receipt-flex"><span>Voucher:</span> <span>{currentReceipt.voucher_code}</span></div>}
          <div className="receipt-divider" />
          <div style={{ fontWeight: "bold", marginBottom: "3px" }}>MENU ITEMS:</div>
          <div style={{ paddingLeft: "1mm" }}>
            {currentReceipt.items_summary.split(", ").map((item, idx) => (
              <div key={idx} className="receipt-flex"><span>{item}</span></div>
            ))}
          </div>
          <div className="receipt-divider" />
          <div className="receipt-flex" style={{ fontWeight: "bold" }}><span>TOTAL NET:</span> <span>Rp {currentReceipt.total_price?.toLocaleString("id-ID")}</span></div>
          <div className="receipt-divider" />
          <div style={{ textAlign: "center", marginTop: "12px", fontSize: "9px" }}>Terima Kasih Atas Kunjungan Anda</div>
        </div>
      )}

      {/* MAIN LAYOUT DASHBOARD */}
      <div className="space-y-6 page-in">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <div className="w-1.5 h-8 rounded-full" style={{ background: "linear-gradient(to bottom,#f59e0b,#92400e)" }} />
              <h1 className="text-3xl font-black tracking-tight" style={{ fontFamily: "'Playfair Display', serif", color: "#3d1a08" }}>Pemesanan Manual Kasir</h1>
            </div>
            <p className="text-xs pl-4 text-neutral-500">Staf: <span className="font-bold text-amber-900">{currentUser?.name}</span></p>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-1.5 px-3 py-2 bg-red-50 text-red-700 border border-red-200 rounded-xl text-xs font-black"><FiLogOut size={13} /> Tutup Shift</button>
        </div>

        {checkoutSuccess && (
          <div className="flex items-center gap-3 px-5 py-4 rounded-2xl bg-emerald-50 border border-emerald-200">
            <FiCheckCircle className="text-emerald-600" size={20} />
            <p className="font-black text-emerald-800 text-sm">Transaksi Pembayaran Selesai!</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-5">
            <div className="panel">
              <div className="panel-header justify-between">
                <span className="panel-title">Digital Menu Grid</span>
                <div className="flex gap-1.5">
                  {["All", "Coffee", "Bakery"].map(tab => (
                    <button key={tab} onClick={() => setActiveMenuTab(tab)} className="px-3 py-1 rounded-lg text-[10px] font-black" style={{ background: activeMenuTab === tab ? "linear-gradient(135deg,#7c3510,#d97706)" : "#f5ede4", color: activeMenuTab === tab ? "white" : "#7c5c40" }}>{tab}</button>
                  ))}
                </div>
              </div>
              <div className="p-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {filteredMenu.map((menu, i) => <MenuCard key={menu.id} menu={menu} onAdd={addToCart} addedId={addedId} delay={i * 40} />)}
              </div>
            </div>

            {/* LIVE HISTORY COMPONENT */}
            <div className="panel">
              <div className="panel-header"><FiClock size={13} style={{ color: "#d97706" }} /><span className="panel-title">Live Orders History</span></div>
              <div className="max-h-56 overflow-y-auto divide-y" style={{ borderColor: "#faf0e8" }}>
                {recentOrders.length === 0 ? (
                  <p className="text-xs text-stone-400 p-5 text-center">Belum ada transaksi real di database.</p>
                ) : (
                  recentOrders.map((o) => (
                    <div key={o.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-amber-50/40">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black" style={{ color: "#3d1a08" }}>{o.customer_name}</span>
                          <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">{o.payment_method}</span>
                          {o.voucher_code && <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">Voucher: {o.voucher_code}</span>}
                          <span className="text-[10px] text-stone-400 font-medium">#{o.id}</span>
                        </div>
                        <p className="text-[11px] text-amber-900 mt-0.5">{o.items_summary}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-black">Rp {o.total_price?.toLocaleString("id-ID")}</span>
                        <button onClick={() => handleReprintOrder(o)} className="p-2 rounded-lg border border-amber-200 bg-amber-50 text-amber-800"><FiPrinter size={12} /></button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* KANAN SIDEBAR: KERANJANG KASIR ADMIN */}
          <div className="space-y-4">
            <div className="panel">
              <div className="panel-header"><FiShoppingCart size={13} style={{ color: "#d97706" }} /><span className="panel-title">Billing & Members</span></div>
              <div className="p-4 space-y-4">
                {/* FIX PENCERIAN MEMBER YANG TERPOTONG */}
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="No HP Member..." 
                    value={searchPhone} 
                    onChange={e => setSearchPhone(e.target.value)} 
                    onKeyDown={e => e.key === "Enter" && handleSearchCustomer()} 
                    className="flex-1 px-3 py-2 text-xs rounded-xl bg-neutral-50 border border-neutral-200 outline-none focus:border-amber-600" 
                  />
                  <button onClick={handleSearchCustomer} className="px-3 py-2 bg-amber-800 text-white rounded-xl text-xs font-black hover:bg-amber-900 transition-colors">Cari</button>
                </div>

                <div className="p-3 rounded-xl bg-amber-50/50 border border-amber-100 text-xs">
                  <div className="flex justify-between"><span className="text-stone-500">Pelanggan:</span><span className="font-black text-stone-800">{selectedCustomer.name}</span></div>
                  <div className="flex justify-between mt-1"><span className="text-stone-500">Grup Segment:</span><span className="font-bold text-amber-800 bg-amber-100/60 px-1.5 py-0.5 rounded text-[10px]">{selectedCustomer.segment}</span></div>
                </div>

                {cart.length === 0 ? (
                  <p className="text-xs text-stone-400 text-center py-8">Keranjang belanja kosong.</p>
                ) : (
                  <>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                      {cart.map(item => <CartItem key={item.id} item={item} onUpdate={updateCartQty} />)}
                    </div>

                    {/* INPUT VOUCHER SISI ADMIN */}
                    <div className="pt-2 border-t border-stone-100 space-y-1.5">
                      <label className="text-[10px] font-black text-stone-500 uppercase flex items-center gap-1"><FiGift className="text-amber-700"/> Voucher CRM Toko</label>
                      <form onSubmit={handleApplyVoucher} className="flex gap-1.5">
                        <input 
                          type="text" 
                          placeholder="KODE VOUCHER" 
                          value={voucherInput} 
                          onChange={e => setVoucherInput(e.target.value)}
                          disabled={!!appliedVoucher}
                          className="flex-1 px-2 py-1.5 text-[11px] border rounded-lg uppercase font-bold text-stone-800 outline-none focus:border-amber-700 bg-stone-50 disabled:bg-stone-100 disabled:text-stone-400"
                        />
                        {appliedVoucher ? (
                          <button type="button" onClick={handleRemoveVoucher} className="px-2.5 py-1.5 bg-rose-50 text-rose-600 border border-rose-200 font-bold text-[11px] rounded-lg">Batal</button>
                        ) : (
                          <button type="submit" className="px-3 py-1.5 bg-stone-800 text-white font-black text-[11px] rounded-lg">Klaim</button>
                        )}
                      </form>
                      {voucherError && <p className="text-[10px] text-rose-600 font-bold">{voucherError}</p>}
                      {appliedVoucher && <p className="text-[10px] text-emerald-700 font-bold">✓ Voucher "{appliedVoucher.code}" Aktif</p>}
                    </div>

                    {/* METODE PEMBAYARAN KASIR */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-stone-500 uppercase">Metode Pembayaran</label>
                      <div className="grid grid-cols-2 gap-2">
                        {["Cash", "QRIS"].map(m => (
                          <button key={m} type="button" onClick={() => setPaymentMethod(m)} className="py-2 rounded-xl text-xs font-black border transition-all" style={{ backgroundColor: paymentMethod === m ? "#3d1a08" : "white", color: paymentMethod === m ? "white" : "#3d1a08", borderColor: paymentMethod === m ? "#3d1a08" : "#e5e5e5" }}>{m}</button>
                        ))}
                      </div>
                    </div>

                    {paymentMethod === "Cash" && (
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-stone-500 uppercase">Uang Tunai Diterima</label>
                        <input type="number" placeholder="Rp 0" value={cashReceived} onChange={e => setCashReceived(e.target.value)} className="w-full px-3 py-2 text-sm font-black rounded-xl border bg-stone-50 text-stone-900 outline-none focus:border-amber-600" />
                      </div>
                    )}

                    {/* RINGKASAN PEMBAYARAN */}
                    <div className="pt-2 border-t text-xs space-y-1">
                      <div className="flex justify-between text-stone-500"><span>Subtotal:</span><span>Rp {totalPrice.toLocaleString("id-ID")}</span></div>
                      {tierDiscountAmount > 0 && <div className="flex justify-between text-stone-400 italic"><span>Diskon Tier ({selectedCustomer.segment}):</span><span>-Rp {tierDiscountAmount.toLocaleString("id-ID")}</span></div>}
                      {voucherDiscount > 0 && <div className="flex justify-between text-emerald-700 font-bold"><span>Potongan Voucher:</span><span>-Rp {voucherDiscount.toLocaleString("id-ID")}</span></div>}
                      <div className="flex justify-between font-black text-stone-900 pt-1 border-t border-dashed text-sm"><span>Total Tagihan:</span><span>Rp {finalPrice.toLocaleString("id-ID")}</span></div>
                      {paymentMethod === "Cash" && cashReceived && (
                        <div className="flex justify-between font-bold text-amber-800 pt-0.5"><span>Kembalian:</span><span>Rp {Math.max(0, changeAmount).toLocaleString("id-ID")}</span></div>
                      )}
                    </div>

                    <button onClick={handleCheckout} disabled={isProcessing} className="w-full py-3 bg-amber-800 text-white font-black text-xs tracking-wider rounded-xl shadow-md hover:bg-amber-900 transition-colors">
                      {isProcessing ? "MEMPROSES..." : "SELESAIKAN TRANSAKSI & CETAK"}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
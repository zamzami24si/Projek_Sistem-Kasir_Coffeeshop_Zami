import { useParams, Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { FaCoffee, FaArrowLeft, FaSave } from "react-icons/fa";
import { FiStar, FiPackage, FiCheckCircle, FiEdit, FiLayers, FiDollarSign, FiFileText } from "react-icons/fi";
import { supabase } from "../../lib/supabaseClient";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [userRole, setUserRole] = useState("user");

  // State untuk form edit data produk (Sudah disinkronkan dengan Database)
  const [formData, setFormData] = useState({
    name: "",
    category: "Coffee",
    price: 0,
    description: "", // Menambahkan deskripsi sesuai kolom database
    image: ""
  });

  useEffect(() => {
    const localUser = localStorage.getItem("user");
    if (localUser) {
      const parsed = JSON.parse(localUser);
      setUserRole(parsed.role || "user");
    }
    fetchProductDetails();
  }, [id]);

  const fetchProductDetails = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;

      if (data) {
        setProduct(data);
        setFormData({
          name: data.name || "",
          category: data.category || "Coffee",
          price: data.price || 0,
          description: data.description || "", // Sinkronisasi kolom description
          image: data.image_url || "" // ✨ SUDAH DIPERBAIKI: Mengambil data dari image_url
        });
      }
    } catch (err) {
      console.error("Gagal memuat detail produk:", err.message);
    } finally {
      setLoading(false);
      setTimeout(() => setVisible(true), 60);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === "price" ? parseInt(value) || 0 : value
    }));
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      
      // ✨ SUDAH DIPERBAIKI: Mengirim payload update sesuai kolom di database
      const { error } = await supabase
        .from("products")
        .update({
          name: formData.name,
          category: formData.category,
          price: formData.price,
          description: formData.description || null,
          image_url: formData.image || null // Sinkronisasi ke image_url (Bukan 'image')
        })
        .eq("id", id);

      if (error) throw error;

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      fetchProductDetails(); // Refresh data terbaru
    } catch (err) {
      alert("Gagal memperbarui produk: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "200px", gap: "10px", color: "#9a7860", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        <span style={{ fontSize: "1.5rem", animation: "spin 1.2s linear infinite", display: "inline-block" }}>☕</span>
        <span style={{ fontWeight: 600 }}>Menyeduh data produk...</span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!product) {
    return (
      <div style={{ textAlign: "center", padding: "60px 20px", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        <h2 style={{ color: "#dc2626", fontWeight: 800, fontSize: "1.2rem" }}>Produk Tidak Ditemukan</h2>
        <Link to="/products" style={{ color: "#9a7860", fontSize: "0.85rem", marginTop: "8px", display: "inline-block" }}>
          ← Kembali ke etalase produk
        </Link>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap');
        .pd-wrap { font-family: 'Plus Jakarta Sans', sans-serif; }
        .fu { opacity: 0; transform: translateY(22px); transition: opacity 0.55s ease, transform 0.55s ease; }
        .fu.show { opacity: 1; transform: translateY(0); }
        .d1 { transition-delay: 0.08s; }
        .d2 { transition-delay: 0.16s; }
        
        .back-link {
          display: inline-flex; align-items: center; gap: 8px;
          font-size: 0.8rem; font-weight: 700; color: #9a7860;
          text-decoration: none; padding: 8px 14px;
          border-radius: 10px; border: 1.5px solid #ede8e3;
          background: #fff; transition: all 0.2s;
        }
        .back-link:hover { color: #6F3414; border-color: #6F3414; background: #fdf5ef; transform: translateX(-2px); }

        .main-card { background: #fff; border-radius: 24px; border: 1.5px solid #ede8e3; box-shadow: 0 8px 40px rgba(111,52,20,0.1); overflow: hidden; display: flex; flex-direction: column; }
        @media (min-width: 768px) { .main-card { flex-direction: row; } }

        .img-pane { width: 100%; position: relative; overflow: hidden; background: linear-gradient(145deg, #fdf5ef 0%, #f5e6d8 100%); display: flex; align-items: center; justify-content: center; padding: 28px; flex-shrink: 0; }
        @media (min-width: 768px) { .img-pane { width: 45%; } }
        
        .product-img { width: 100%; height: 280px; object-fit: cover; border-radius: 18px; box-shadow: 0 12px 40px rgba(111,52,20,0.2); position: relative; z-index: 1; transition: transform 0.5s ease; }
        .content-pane { flex: 1; padding: 32px 30px; display: flex; flex-direction: column; justify-content: space-between; }
        .cat-chip { display: inline-flex; align-items: center; gap: 6px; font-size: 0.65rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: #6F3414; margin-bottom: 6px; }
        .prod-name { font-size: 1.7rem; font-weight: 900; color: #1a0a03; letter-spacing: -0.025em; line-height: 1.15; margin: 0 0 12px; }
        
        .input-style { width: 100%; padding: 10px 14px; border-radius: 12px; border: 1.5px solid #ede8e3; font-size: 0.85rem; outline: none; transition: border-color 0.2s; background: #fffcf9; color: #3d1a08; }
        .input-style:focus { border-color: #d97706; }
        .spinner { width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin2 0.7s linear infinite; display: inline-block; }
        @media (min-width: 768px) { .img-pane { width: 45%; } }
        @keyframes spin2 { to { transform: rotate(360deg); } }
      `}</style>

      <div className="pd-wrap" style={{ maxWidth: "900px", margin: "0 auto", padding: "16px", display: "flex", flexDirection: "column", gap: "20px" }}>
        
        {/* Tombol Kembali */}
        <div className={`fu ${visible ? "show" : ""}`}>
          <Link to="/products" className="back-link">
            <FaArrowLeft size={11} /> Back to Products
          </Link>
        </div>

        {/* Info Card Utama */}
        <div className={`main-card fu d1 ${visible ? "show" : ""}`}>
          
          {/* Gambar Preview */}
          <div className="img-pane">
            <img 
              src={product.image_url || "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500"} 
              alt={product.name} 
              className="product-img" 
            />
          </div>

          {/* Sisi Konten / Form Update */}
          <div className="content-pane">
            {userRole === "user" ? (
              // Tampilan Read-Only untuk Staff biasa / Kasir
              <div>
                <div className="cat-chip"><FaCoffee size={10} /> {product.category}</div>
                <h2 className="prod-name">{product.name}</h2>
                <p style={{ fontSize: "0.85rem", color: "#6b4226", marginBottom: "16px", lineHeight: 1.5 }}>
                  {product.description || "Tidak ada deskripsi untuk menu ini."}
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px", background: "#fffcf9", padding: "20px", borderRadius: "16px", border: "1px solid #ede8e3" }}>
                  <div style={{ display: "flex", justifyValue: "space-between", justifyContent: "space-between", fontSize: "0.9rem" }}>
                    <span style={{ color: "#b09070", fontWeight: 500 }}>Harga Jual</span>
                    <span style={{ fontWeight: 800, color: "#7c3510" }}>Rp {product.price?.toLocaleString("id-ID")}</span>
                  </div>
                  <div style={{ display: "flex", justifyValue: "space-between", justifyContent: "space-between", fontSize: "0.9rem" }}>
                    <span style={{ color: "#b09070", fontWeight: 500 }}>Status Ketersediaan</span>
                    <span style={{ fontWeight: 800, color: product.is_available ? "#059669" : "#dc2626" }}>
                      {product.is_available ? "Tersedia di Kasir" : "Kosong"}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              // Tampilan Form Edit Interaktif untuk Admin/Owner
              <form onSubmit={handleUpdateProduct} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <div className="cat-chip"><FiEdit size={10} /> Editor Mode (Admin)</div>
                
                <div>
                  <label style={{ fontSize: "0.7rem", fontWeight: 800, color: "#6b4226", display: "block", marginBottom: "4px" }}>NAMA MENU</label>
                  <input type="text" name="name" value={formData.name} onChange={handleInputChange} className="input-style" required />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div>
                    <label style={{ fontSize: "0.7rem", fontWeight: 800, color: "#6b4226", display: "block", marginBottom: "4px" }}>KATEGORI</label>
                    <select name="category" value={formData.category} onChange={handleInputChange} className="input-style" style={{ height: "41px" }}>
                      <option value="Coffee">Coffee</option>
                      <option value="Bakery">Bakery</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: "0.7rem", fontWeight: 800, color: "#6b4226", display: "block", marginBottom: "4px" }}>HARGA JUAL (RP)</label>
                    <input type="number" name="price" value={formData.price} onChange={handleInputChange} className="input-style" required />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: "0.7rem", fontWeight: 800, color: "#6b4226", display: "block", marginBottom: "4px" }}>DESKRIPSI MENU</label>
                  <textarea name="description" value={formData.description} onChange={handleInputChange} className="input-style" rows="2" style={{ resize: "none" }} placeholder="Tulis deskripsi rasa atau komposisi..." />
                </div>

                <div>
                  <label style={{ fontSize: "0.7rem", fontWeight: 800, color: "#6b4226", display: "block", marginBottom: "4px" }}>URL GAMBAR</label>
                  <input type="text" name="image" value={formData.image} onChange={handleInputChange} className="input-style" placeholder="https://images.unsplash.com/..." />
                </div>

                <button 
                  type="submit" 
                  disabled={saving}
                  style={{
                    width: "100%", padding: "12px", borderRadius: "12px", border: "none", fontSize: "0.85rem", fontWeight: 800, cursor: "pointer",
                    background: saved ? "linear-gradient(135deg, #065f46, #059669)" : "linear-gradient(135deg, #3b1a08, #6F3414)", color: "#fff",
                    boxShadow: "0 4px 14px rgba(111,52,20,0.2)", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginTop: "10px"
                  }}
                >
                  {saving ? (
                    <><span className="spinner" /> Menyimpan Perubahan...</>
                  ) : saved ? (
                    <><FiCheckCircle size={14} /> Berhasil Diperbarui!</>
                  ) : (
                    <><FaSave size={12} /> Simpan Pembaruan Menu</>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Modul Atur Resep Bahan Baku (Recipe Blueprint) */}
        <div className={`desc-card fu d2 ${visible ? "show" : ""}`} style={{ background: "#fff", borderRadius: "20px", border: "1.5px solid #ede8e3", padding: "22px 24px", boxShadow: "0 4px 20px rgba(111,52,20,0.06)" }}>
          <p style={{ fontSize: "0.82rem", fontWeight: 800, color: "#3b1a08", margin: "0 0 6px" }}>📋 Recipe Formula & Inventory Connector</p>
          <p style={{ fontSize: "0.8rem", color: "#7a5a40", lineHeight: 1.6, margin: "0 0 16px" }}>
            Menu ini dikonfigurasi secara cloud. Setiap penjualan 1 unit produk otomatis memotong alokasi kuantitas stok bahan baku di gudang logistik utama secara *real-time*.
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", background: "#fdf5ef", border: "1px solid #f0d5b0", padding: "12px 16px", borderRadius: "12px", fontSize: "0.78rem", color: "#7c3510", fontWeight: 700 }}>
            <FiPackage size={14} /> Sinkronisasi Otomatis Supabase Cloud Aktif.
          </div>
        </div>

      </div>
    </>
  );
}
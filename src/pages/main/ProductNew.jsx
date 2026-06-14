import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FiArrowLeft, FiSave, FiLayers, FiDollarSign, FiImage, FiType, FiFileText } from "react-icons/fi";
import { supabase } from "../../lib/supabaseClient";

export default function ProductNew() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "Coffee", 
    price: "",
    image: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price) {
      alert("Mohon isi semua field wajib (Nama dan Harga)!");
      return;
    }

    try {
      setSubmitting(true);

      const { error } = await supabase
        .from("products")
        .insert([
          {
            name: formData.name,
            description: formData.description || null,
            price: parseInt(formData.price) || 0,
            image_url: formData.image || null, // Sinkron ke 'image_url'
            category: formData.category,
            is_available: true
          }
        ]);

      if (error) throw error;

      alert("Produk baru berhasil ditambahkan ke etalase!");
      navigate("/products"); 
    } catch (err) {
      alert("Gagal menambahkan produk: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght=700;900&display=swap');
        @keyframes formIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .form-in { animation: formIn 0.4s cubic-bezier(.34,1.1,.64,1) both; }
        .input-focus:focus { border-color: #d97706 !important; box-shadow: 0 0 0 3px rgba(245,158,11,0.15) !important; }
        .input-style { transition: all 0.2s; outline: none; border: 1.5px solid #e8dfd6; background: #fffcf9; }
      `}</style>

      <div className="max-w-2xl mx-auto space-y-6 form-in">
        <div className="flex items-center justify-between">
          <Link 
            to="/products" 
            className="flex items-center gap-2 text-xs font-black transition-colors" 
            style={{ color: "#a07050" }}
            onMouseEnter={(e) => e.currentTarget.style.color = "#7c3510"}
            onMouseLeave={(e) => e.currentTarget.style.color = "#a07050"}
          >
            <FiArrowLeft size={14} /> Kembali ke Etalase
          </Link>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-1.5 h-7 rounded-full" style={{ background: "linear-gradient(to bottom,#f59e0b,#92400e)" }} />
            <h1 className="text-2xl font-black tracking-tight" style={{ fontFamily: "'Playfair Display', serif", color: "#3d1a08" }}>Add New Product</h1>
          </div>
          <p className="text-xs pl-4" style={{ color: "#a07050" }}>Daftarkan varian produk makanan atau minuman baru ke sistem cloud</p>
        </div>

        <form 
          onSubmit={handleSubmit} 
          className="p-8 rounded-3xl bg-white border" 
          style={{ borderColor: "rgba(231,220,210,0.8)", boxShadow: "0 10px 30px rgba(120,60,20,0.05)" }}
        >
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-black uppercase tracking-wider mb-2" style={{ color: "#6b4226" }}>
                <span className="flex items-center gap-1.5"><FiType size={12} /> Nama Menu <span className="text-red-500">*</span></span>
              </label>
              <input 
                type="text" 
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Contoh: Iced Aren Latte XL"
                className="w-full px-4 py-3 rounded-xl text-sm font-medium input-style input-focus"
                style={{ color: "#3d1a08" }}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider mb-2" style={{ color: "#6b4226" }}>
                <span className="flex items-center gap-1.5"><FiLayers size={12} /> Kategori Menu</span>
              </label>
              <select 
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl text-sm font-medium input-style input-focus bg-white"
                style={{ color: "#3d1a08" }}
              >
                <option value="Coffee">Coffee</option>
                <option value="Bakery">Bakery</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider mb-2" style={{ color: "#6b4226" }}>
                <span className="flex items-center gap-1.5"><FiFileText size={12} /> Deskripsi Menu (Opsional)</span>
              </label>
              <textarea 
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Tuliskan detail komposisi atau catatan menu di sini..."
                rows="3"
                className="w-full px-4 py-3 rounded-xl text-sm font-medium input-style input-focus"
                style={{ color: "#3d1a08", resize: "none" }}
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider mb-2" style={{ color: "#6b4226" }}>
                <span className="flex items-center gap-1.5"><FiDollarSign size={12} /> Harga Jual (Rupiah) <span className="text-red-500">*</span></span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-black text-stone-400">Rp</span>
                <input 
                  type="number" 
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="Gunakan angka saja, misal: 28000"
                  min="0"
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm font-medium input-style input-focus"
                  style={{ color: "#3d1a08" }}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider mb-2" style={{ color: "#6b4226" }}>
                <span className="flex items-center gap-1.5"><FiImage size={12} /> URL Gambar Produk (Opsional)</span>
              </label>
              <input 
                type="url" 
                name="image"
                value={formData.image}
                onChange={handleChange}
                placeholder="https://images.unsplash.com/... atau kosongkan"
                className="w-full px-4 py-3 rounded-xl text-sm font-medium input-style input-focus"
                style={{ color: "#3d1a08" }}
              />
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-2xl text-white font-black text-sm transition-all flex items-center justify-center gap-2"
                style={{
                  background: "linear-gradient(135deg,#7c3510,#d97706)",
                  boxShadow: "0 6px 20px rgba(124,53,16,0.3)",
                  opacity: submitting ? 0.7 : 1,
                  cursor: submitting ? "not-allowed" : "pointer"
                }}
              >
                <FiSave size={15} />
                {submitting ? "Menyimpan ke Cloud..." : "Simpan Produk Baru"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
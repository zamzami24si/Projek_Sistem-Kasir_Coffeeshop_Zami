import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom"; 
import { 
  FiCoffee, FiMapPin, FiInstagram, FiArrowRight, 
  FiStar, FiUsers, FiAward, FiCheckCircle, FiXCircle, 
  FiShoppingBag, FiPhone, FiMail 
} from "react-icons/fi";
// Sesuaikan import Supabase sesuai struktur folder Anda
import { supabase } from "../../lib/supabaseClient"; 

export default function CompanyProfile() {
  const [scrolled, setScrolled] = useState(false);
  const [dbProducts, setDbProducts] = useState([]);

  // Helper Format Rupiah
  const formatRp = (val) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(val);

  useEffect(() => {
    // 1. Efek Navbar
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);

    // 2. Fetch Data Menu
    const fetchMenu = async () => {
      try {
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .order("name", { ascending: true });
        
        if (!error && data) {
          setDbProducts(data);
        }
      } catch (err) {
        console.error("Gagal mengambil data menu:", err);
      }
    };

    fetchMenu();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fungsi khusus untuk smooth scrolling saat klik link navbar
  const scrollToSection = (e, sectionId) => {
    e.preventDefault();
    const element = document.getElementById(sectionId);
    if (element) {
      // Offset disesuaikan dengan tinggi navbar agar konten tidak tertutup navbar
      const offset = 80; 
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
    }
  };

  return (
    <div className="font-sans text-stone-800 bg-stone-50 min-h-screen selection:bg-amber-200">
      <style>{`
        /* Menambahkan smooth scrolling ke seluruh halaman */
        html { scroll-behavior: smooth; }

        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght=400;600;700;900&display=swap');
        
        .font-serif { font-family: 'Playfair Display', Georgia, serif; }
        
        @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fadeIn 0.8s cubic-bezier(0.4, 0, 0.2, 1) forwards; }
        .delay-100 { animation-delay: 100ms; }
        .delay-200 { animation-delay: 200ms; }
        .delay-300 { animation-delay: 300ms; }

        .hero-bg {
          background-image: linear-gradient(rgba(18, 9, 4, 0.6), rgba(18, 9, 4, 0.8)), 
                            url('https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=1600&auto=format&fit=crop');
          background-size: cover;
          background-position: center;
          background-attachment: fixed;
        }
      `}</style>

      {/* ─── NAVBAR ─── */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled ? "bg-white/90 backdrop-blur-md shadow-sm py-3" : "bg-transparent py-5"
      }`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div 
            onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
            className={`font-serif text-2xl font-black tracking-tighter cursor-pointer ${scrolled ? "text-stone-900" : "text-white"}`}
          >
            Kawan<span className="text-amber-500">.</span>
          </div>
          
          <div className="hidden md:flex gap-8 items-center">
            <a href="#about" onClick={(e) => scrollToSection(e, 'about')} className={`text-sm font-semibold hover:text-amber-500 transition ${scrolled ? "text-stone-600" : "text-stone-200"}`}>Tentang Kami</a>
            <a href="#menu" onClick={(e) => scrollToSection(e, 'menu')} className={`text-sm font-semibold hover:text-amber-500 transition ${scrolled ? "text-stone-600" : "text-stone-200"}`}>Menu Andalan</a>
            <a href="#contact" onClick={(e) => scrollToSection(e, 'contact')} className={`text-sm font-semibold hover:text-amber-500 transition ${scrolled ? "text-stone-600" : "text-stone-200"}`}>Kontak</a>
          </div>

          <div className="flex gap-3">
            <Link 
              to="/login" 
              className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${
                scrolled 
                  ? "text-stone-700 hover:bg-stone-100" 
                  : "text-white hover:bg-white/20"
              }`}
            >
              Masuk
            </Link>
            <Link 
              to="/register" 
              className="px-5 py-2 rounded-full text-sm font-bold bg-amber-500 text-stone-900 hover:bg-amber-400 shadow-md transition-all transform hover:-translate-y-0.5"
            >
              Daftar Sekarang
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── HERO SECTION ─── */}
      <header className="hero-bg h-screen relative flex items-center justify-center text-center px-6">
        <div className="max-w-3xl pt-20">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 text-amber-300 text-xs font-bold px-4 py-1.5 rounded-full mb-6 animate-fade-in uppercase tracking-widest">
            <FiAward size={14} /> Premium Coffee Experience Since 2018
          </div>
          <h1 className="font-serif text-5xl md:text-7xl font-black text-white leading-tight mb-6 animate-fade-in delay-100">
            Momen Berharga di Setiap <span className="text-amber-500 italic">Tegukan.</span>
          </h1>
          <p className="text-stone-300 text-lg md:text-xl mb-10 max-w-2xl mx-auto animate-fade-in delay-200 font-medium">
            Kami meracik biji kopi pilihan dari petani lokal Sumatera dengan penuh kehangatan khas Indonesia. Jadikan hari-harimu lebih berarti bersama Kawan Coffee.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in delay-300">
            <Link 
              to="/login" 
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-amber-500 text-stone-900 font-black text-sm tracking-wide hover:bg-amber-400 transition flex items-center justify-center gap-2 shadow-lg shadow-amber-500/30"
            >
              Pesan Sekarang <FiArrowRight size={18} />
            </Link>
            <a 
              href="#about" 
              onClick={(e) => scrollToSection(e, 'about')}
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white font-bold text-sm tracking-wide hover:bg-white/20 transition flex items-center justify-center"
            >
              Kenali Kami Lebih Dekat
            </a>
          </div>
        </div>
      </header>

      {/* ─── HIGHLIGHT STATS SECTION ─── */}
      <section className="relative -mt-16 z-10 max-w-5xl mx-auto px-6">
        <div className="bg-white/90 backdrop-blur-xl border border-stone-200 rounded-3xl p-8 shadow-xl grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-stone-200">
          <div className="flex flex-col items-center pt-4 md:pt-0">
            <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mb-4"><FiCoffee size={24} /></div>
            <h3 className="font-serif text-3xl font-black text-stone-800">50+</h3>
            <p className="text-sm font-bold text-stone-500 uppercase tracking-wider mt-1">Varian Menu</p>
          </div>
          <div className="flex flex-col items-center pt-8 md:pt-0">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mb-4"><FiUsers size={24} /></div>
            <h3 className="font-serif text-3xl font-black text-stone-800">7.000+</h3>
            <p className="text-sm font-bold text-stone-500 uppercase tracking-wider mt-1">Pelanggan Setia</p>
          </div>
          <div className="flex flex-col items-center pt-8 md:pt-0">
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-4"><FiStar size={24} /></div>
            <h3 className="font-serif text-3xl font-black text-stone-800">4.9/5</h3>
            <p className="text-sm font-bold text-stone-500 uppercase tracking-wider mt-1">Rating Kepuasan</p>
          </div>
        </div>
      </section>

      {/* ─── ABOUT SECTION ─── */}
      <section id="about" className="py-24 px-6 max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16">
        <div className="w-full md:w-1/2 relative">
          <div className="absolute inset-0 bg-amber-500 rounded-3xl transform translate-x-4 translate-y-4 -z-10"></div>
          <img 
            src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=800&auto=format&fit=crop" 
            alt="Suasana Kawan Coffee" 
            className="rounded-3xl w-full h-[400px] object-cover shadow-lg"
          />
        </div>
        <div className="w-full md:w-1/2 space-y-6">
          <p className="text-amber-600 font-bold tracking-widest uppercase text-sm flex items-center gap-2">
            <span className="w-8 h-0.5 bg-amber-600"></span> Cerita Kami
          </p>
          <h2 className="font-serif text-4xl font-black text-stone-900 leading-tight">
            Lebih dari sekadar tempat ngopi, ini adalah rumah keduamu.
          </h2>
          <p className="text-stone-600 leading-relaxed">
            Berdiri sejak tahun 2018, Kawan Coffee lahir dari kecintaan kami terhadap kopi Nusantara. Kami percaya bahwa setiap cangkir kopi memiliki ceritanya sendiri. Dengan mengandalkan biji kopi langsung dari petani lokal dan diproses oleh barista berpengalaman, kami menyajikan rasa yang otentik di setiap seduhan.
          </p>
          <Link to="/register" className="inline-flex items-center gap-2 font-bold text-amber-600 hover:text-amber-700 transition">
            Bergabung dengan program membership kami <FiArrowRight />
          </Link>
        </div>
      </section>

      {/* ─── MENU SECTION (DATA DARI SUPABASE) ─── */}
      <section id="menu" className="py-24 px-6 bg-stone-100/50 border-y border-stone-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-amber-600 font-bold tracking-widest uppercase text-sm flex items-center justify-center gap-2 mb-3">
              <span className="w-8 h-0.5 bg-amber-600"></span> Spesial Untukmu <span className="w-8 h-0.5 bg-amber-600"></span>
            </p>
            <h2 className="font-serif text-4xl font-black text-stone-900">Menu Andalan Kami</h2>
            <p className="text-stone-500 mt-4 max-w-2xl mx-auto">
              Jelajahi racikan kopi terbaik dan penganan lezat kami. Daftar menu ini selalu diperbarui secara langsung dari dapur Kawan Coffee.
            </p>
          </div>

          {dbProducts.length === 0 ? (
            <div className="text-center py-20 text-stone-400">
              <FiCoffee size={48} className="mx-auto mb-4 opacity-30" />
              <p className="font-bold">Sedang memuat racikan kopi terbaik kami...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {dbProducts.slice(0, 8).map((product) => ( // Batasi tampilan di halaman depan ke 8 menu
                <div
                  key={product.id}
                  className="group relative rounded-3xl overflow-hidden flex flex-col bg-white border border-stone-200/80 transition-all duration-300 hover:-translate-y-1.5"
                  style={{ boxShadow: "0 4px 20px rgba(120,60,20,0.08)" }}
                >
                  {/* Gambar Produk */}
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={product.image_url || "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500"}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500";
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-900/60 to-transparent" />

                    {/* Kategori */}
                    <div className="absolute top-3 left-3">
                      <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white">
                        {product.category || "Menu"}
                      </span>
                    </div>

                    {/* Harga */}
                    <div className="absolute bottom-3 right-3">
                      <span className="text-sm font-black px-3 py-1.5 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 text-white shadow-lg shadow-amber-500/30">
                        {formatRp(product.price)}
                      </span>
                    </div>
                  </div>

                  {/* Info Konten */}
                  <div className="flex flex-col flex-1 p-5 gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-black text-lg text-stone-800 leading-tight">{product.name}</h3>
                      
                      {/* Badge Ketersediaan */}
                      <span className={`inline-flex items-center gap-1 text-[10px] font-black px-2 py-1 rounded-lg shrink-0 ${
                        product.is_available ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                      }`}>
                        {product.is_available ? <><FiCheckCircle size={10}/> Tersedia</> : <><FiXCircle size={10}/> Kosong</>}
                      </span>
                    </div>

                    <p className="text-xs line-clamp-2 text-stone-500 mb-2 min-h-[2rem]">
                      {product.description || "Rasakan keunikan perpaduan rasa dalam setiap sajian menu andalan Kawan Coffee."}
                    </p>

                    {/* Tombol Pesan (Arahkan pengunjung ke Login) */}
                    <Link
                      to="/login"
                      className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-black text-sm transition-all duration-200 mt-auto ${
                        product.is_available 
                          ? "bg-gradient-to-br from-amber-500 to-amber-600 text-white hover:shadow-lg hover:shadow-amber-500/30 hover:-translate-y-0.5" 
                          : "bg-stone-100 text-stone-400 pointer-events-none"
                      }`}
                    >
                      <FiShoppingBag size={14} />
                      {product.is_available ? "Pesan Sekarang" : "Menu Sedang Kosong"}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="text-center mt-14">
            <Link to="/login" className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full border-2 border-stone-200 text-stone-600 font-bold hover:border-amber-500 hover:text-amber-600 hover:bg-amber-50 transition-all">
              Lihat Semua Menu <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── FOOTER & CONTACT SECTION ─── */}
      <footer id="contact" className="bg-stone-950 text-stone-400 pt-20 pb-10 px-6 border-t-[8px] border-amber-500">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 mb-16">
          
          {/* Info Utama */}
          <div className="space-y-4">
            <div className="font-serif text-3xl font-black text-white mb-4">
              Kawan<span className="text-amber-500">.</span>
            </div>
            <p className="text-sm leading-relaxed max-w-sm">
              Kami menyajikan lebih dari sekadar kopi. Kawan Coffee adalah ruang komunal tempat ide bertukar, tawa tercipta, dan memori diukir bersama.
            </p>
            <div className="flex gap-4 pt-2">
              <a href="#" className="w-10 h-10 rounded-full bg-stone-900 border border-stone-800 flex items-center justify-center hover:bg-amber-500 hover:text-white hover:border-amber-500 transition-all">
                <FiInstagram size={18} />
              </a>
            </div>
          </div>

          {/* Kontak & Lokasi */}
          <div className="space-y-6">
            <h4 className="text-white font-bold uppercase tracking-widest text-sm mb-6">Hubungi Kami</h4>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-4">
                <FiMapPin className="text-amber-500 mt-1 flex-shrink-0" size={18} />
                <p>
                  <span className="block text-white font-semibold mb-1">Kawan Coffee HQ</span>
                  Jl. Jenderal Sudirman No. 123,<br />
                  Kec. Marpoyan Damai, Kota Pekanbaru,<br />
                  Riau 28128, Indonesia
                </p>
              </div>
              <div className="flex items-center gap-4">
                <FiPhone className="text-amber-500 flex-shrink-0" size={18} />
                <p>+62 812 3456 7890</p>
              </div>
              <div className="flex items-center gap-4">
                <FiMail className="text-amber-500 flex-shrink-0" size={18} />
                <p>halo@kawancoffee.id</p>
              </div>
            </div>
          </div>

          {/* Jam Operasional */}
          <div className="space-y-6">
            <h4 className="text-white font-bold uppercase tracking-widest text-sm mb-6">Jam Operasional</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex justify-between border-b border-stone-800 pb-2">
                <span>Senin - Jumat</span>
                <span className="text-white font-medium">08:00 - 22:00 WIB</span>
              </li>
              <li className="flex justify-between border-b border-stone-800 pb-2">
                <span>Sabtu</span>
                <span className="text-white font-medium">08:00 - 23:30 WIB</span>
              </li>
              <li className="flex justify-between pb-2">
                <span>Minggu</span>
                <span className="text-white font-medium">07:00 - 22:00 WIB</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bawah Footer */}
        <div className="max-w-7xl mx-auto border-t border-stone-800 pt-8 text-xs flex flex-col md:flex-row justify-between items-center gap-4">
          <p>&copy; {new Date().getFullYear()} Kawan Coffee. Hak cipta dilindungi.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition">Syarat & Ketentuan</a>
            <a href="#" className="hover:text-white transition">Kebijakan Privasi</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
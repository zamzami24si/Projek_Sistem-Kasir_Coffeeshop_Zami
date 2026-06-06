import { useState, useEffect } from "react";
import { FiSave, FiLock, FiCoffee, FiCheck, FiEye, FiEyeOff } from "react-icons/fi";

export default function Settings() {
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [updatingPwd, setUpdatingPwd] = useState(false);
  const [updatedPwd, setUpdatedPwd] = useState(false);
  const [isOpen, setIsOpen] = useState(true);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(t);
  }, []);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => { setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 2500); }, 1600);
  };

  const handlePwd = () => {
    setUpdatingPwd(true);
    setTimeout(() => { setUpdatingPwd(false); setUpdatedPwd(true); setTimeout(() => setUpdatedPwd(false), 2500); }, 1600);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap');
        .st-wrap { font-family: 'Plus Jakarta Sans', sans-serif; }

        .fu { opacity: 0; transform: translateY(20px); transition: opacity 0.52s ease, transform 0.52s ease; }
        .fu.show { opacity: 1; transform: translateY(0); }
        .d1 { transition-delay: 0.08s; } .d2 { transition-delay: 0.16s; } .d3 { transition-delay: 0.24s; }

        /* header gradient card */
        .st-header {
          background: linear-gradient(135deg, #2d1206 0%, #6F3414 50%, #b5652a 100%);
          border-radius: 20px; padding: 26px 30px;
          position: relative; overflow: hidden;
          box-shadow: 0 8px 32px rgba(111,52,20,0.3);
        }
        .st-header::before { content:''; position:absolute; top:-45px; right:-35px; width:180px; height:180px; border-radius:50%; background:rgba(255,255,255,0.05); }
        .st-header::after  { content:''; position:absolute; bottom:-55px; left:60px; width:220px; height:220px; border-radius:50%; background:rgba(255,255,255,0.04); }

        /* cards */
        .card { background:#fff; border-radius:20px; border:1.5px solid #ede8e3; box-shadow:0 4px 20px rgba(111,52,20,0.07); }

        /* section label */
        .sec-label { font-size:0.68rem; font-weight:800; letter-spacing:0.1em; text-transform:uppercase; color:#a07850; display:flex; align-items:center; gap:8px; padding-bottom:14px; border-bottom:1.5px solid #f5ede6; margin-bottom:18px; }

        /* inputs */
        .st-label { font-size:0.67rem; font-weight:800; letter-spacing:0.09em; text-transform:uppercase; color:#a07850; display:block; margin-bottom:6px; }
        .st-input {
          width:100%; border:1.5px solid #e8dfd7; background:#fdf9f6;
          border-radius:12px; padding:10px 14px;
          font-size:0.83rem; font-family:'Plus Jakarta Sans',sans-serif;
          color:#3b1a08; outline:none;
          transition:border-color 0.2s, box-shadow 0.2s, background 0.2s;
        }
        .st-input:focus { border-color:#6F3414; box-shadow:0 0 0 3px rgba(111,52,20,0.1); background:#fff; }

        /* pwd input wrapper */
        .pwd-wrap { position:relative; }
        .pwd-wrap .st-input { padding-right:38px; }
        .pwd-eye { position:absolute; right:12px; top:50%; transform:translateY(-50%); background:none; border:none; cursor:pointer; color:#b09070; padding:0; display:flex; transition:color 0.2s; }
        .pwd-eye:hover { color:#6F3414; }

        /* save button */
        .save-btn {
          padding:10px 22px; border-radius:12px; border:none;
          font-family:'Plus Jakarta Sans',sans-serif; font-size:0.82rem; font-weight:800;
          cursor:pointer; display:inline-flex; align-items:center; gap:8px;
          transition:opacity 0.2s, transform 0.15s, box-shadow 0.2s;
          position:relative; overflow:hidden;
        }
        .save-btn.idle { background:linear-gradient(135deg,#3b1a08,#6F3414 60%,#a0522d); color:#fff; box-shadow:0 5px 18px rgba(111,52,20,0.32); }
        .save-btn.idle:hover { opacity:0.88; transform:translateY(-2px); box-shadow:0 8px 24px rgba(111,52,20,0.4); }
        .save-btn.loading { background:linear-gradient(135deg,#6F3414,#a0522d); color:#fde8cc; cursor:not-allowed; }
        .save-btn.success { background:linear-gradient(135deg,#065f46,#059669); color:#fff; box-shadow:0 5px 18px rgba(5,150,105,0.32); }
        .save-btn.loading::after { content:''; position:absolute; top:0; left:-100%; width:60%; height:100%; background:linear-gradient(90deg,transparent,rgba(255,255,255,0.15),transparent); animation:shimmer 1s infinite; }

        /* pwd update btn */
        .pwd-btn {
          width:100%; padding:10px; border-radius:12px; border:none;
          font-family:'Plus Jakarta Sans',sans-serif; font-size:0.8rem; font-weight:800;
          cursor:pointer; display:flex; align-items:center; justify-content:center; gap:8px;
          transition:opacity 0.2s, transform 0.15s, box-shadow 0.2s;
          position:relative; overflow:hidden;
        }
        .pwd-btn.idle { background:linear-gradient(135deg,#f5ede6,#ede0d5); color:#6F3414; border:1.5px solid #e0c9b8; }
        .pwd-btn.idle:hover { background:linear-gradient(135deg,#3b1a08,#6F3414); color:#fff; border-color:transparent; box-shadow:0 4px 14px rgba(111,52,20,0.28); transform:translateY(-1px); }
        .pwd-btn.loading { background:linear-gradient(135deg,#6F3414,#a0522d); color:#fde8cc; cursor:not-allowed; }
        .pwd-btn.success { background:linear-gradient(135deg,#065f46,#059669); color:#fff; }
        .pwd-btn.loading::after { content:''; position:absolute; top:0; left:-100%; width:60%; height:100%; background:linear-gradient(90deg,transparent,rgba(255,255,255,0.15),transparent); animation:shimmer 1s infinite; }

        @keyframes shimmer { to { left:160%; } }
        @keyframes spin { to { transform:rotate(360deg); } }
        .spinner { width:13px; height:13px; border:2px solid rgba(255,255,255,0.3); border-top-color:#fff; border-radius:50%; animation:spin 0.7s linear infinite; display:inline-block; }

        /* toggle */
        .toggle-track {
          width:44px; height:24px; border-radius:99px;
          transition:background 0.3s;
          position:relative; cursor:pointer; flex-shrink:0;
        }
        .toggle-thumb {
          position:absolute; top:3px; width:18px; height:18px;
          background:#fff; border-radius:50%;
          box-shadow:0 1px 4px rgba(0,0,0,0.2);
          transition:left 0.3s cubic-bezier(.34,1.4,.64,1);
        }

        /* status row */
        .status-row {
          display:flex; justify-content:space-between; align-items:center;
          background:linear-gradient(135deg,#fdf9f6,#fdf5ef);
          border:1.5px solid #ede8e3;
          border-radius:14px; padding:14px 16px;
        }
      `}</style>

      <div className="st-wrap" style={{ display:"flex", flexDirection:"column", gap:"20px" }}>

        {/* Header */}
        <div className={`st-header fu ${visible?"show":""}`} style={{ position:"relative", zIndex:1 }}>
          <h1 style={{ fontSize:"1.45rem", fontWeight:800, color:"#fff", margin:0, letterSpacing:"-0.01em", position:"relative", zIndex:1 }}>Settings</h1>
          <p style={{ fontSize:"0.8rem", color:"rgba(255,255,255,0.6)", margin:"5px 0 0", fontWeight:500, position:"relative", zIndex:1 }}>
            Manage your bakery shop configurations and system preferences
          </p>
        </div>

        {/* Grid */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"20px", alignItems:"start" }}>

          {/* Store Profile — spans 2 cols */}
          <div className={`card fu d1 ${visible?"show":""}`} style={{ gridColumn:"span 2", padding:"24px" }}>
            <div className="sec-label">
              <FiCoffee size={13} color="#6F3414" /> Store Profile
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"14px", marginBottom:"20px" }}>
              <div>
                <label className="st-label">Store Name</label>
                <input className="st-input" type="text" defaultValue="Coffee & Bakery HQ" />
              </div>
              <div>
                <label className="st-label">Business Email</label>
                <input className="st-input" type="email" defaultValue="hello@coffeebakery.com" />
              </div>
              <div style={{ gridColumn:"span 2" }}>
                <label className="st-label">Store Address</label>
                <textarea className="st-input" rows={3} defaultValue="Jl. Senopati No. 45, Kebayoran Baru, Jakarta Selatan" style={{ resize:"none", lineHeight:1.6 }} />
              </div>
            </div>

            <div style={{ display:"flex", justifyContent:"flex-end" }}>
              <button
                className={`save-btn ${saved?"success":saving?"loading":"idle"}`}
                onClick={handleSave}
                disabled={saving}
              >
                {saving  ? <><span className="spinner"/> Saving...</> :
                 saved   ? <><FiCheck size={13}/> Saved!</> :
                           <><FiSave size={13}/> Save Changes</>}
              </button>
            </div>
          </div>

          {/* Right column */}
          <div style={{ display:"flex", flexDirection:"column", gap:"16px" }}>

            {/* Store Status */}
            <div className={`card fu d2 ${visible?"show":""}`} style={{ padding:"22px" }}>
              <div className="sec-label" style={{ marginBottom:"14px" }}>
                Store Status
              </div>
              <div className="status-row">
                <div>
                  <p style={{ fontSize:"0.83rem", fontWeight:700, color:"#3b1a08", margin:0 }}>Accepting Orders</p>
                  <p style={{ fontSize:"0.7rem", color:"#b09070", margin:"3px 0 0", fontWeight:500 }}>Toggle cash register status</p>
                </div>
                <div
                  className="toggle-track"
                  style={{ background: isOpen ? "linear-gradient(135deg,#059669,#10b981)" : "#d1c5bb" }}
                  onClick={() => setIsOpen(!isOpen)}
                >
                  <div className="toggle-thumb" style={{ left: isOpen ? "23px" : "3px" }} />
                </div>
              </div>
              <p style={{ fontSize:"0.7rem", fontWeight:700, color: isOpen ? "#059669" : "#9a7860", marginTop:"10px", textAlign:"center" }}>
                {isOpen ? "🟢 Store is currently open" : "🔴 Store is currently closed"}
              </p>
            </div>

            {/* Security */}
            <div className={`card fu d3 ${visible?"show":""}`} style={{ padding:"22px" }}>
              <div className="sec-label">
                <FiLock size={12} color="#6F3414" /> Security
              </div>

              <div style={{ display:"flex", flexDirection:"column", gap:"10px", marginBottom:"14px" }}>
                <div className="pwd-wrap">
                  <input className="st-input" type={showCurrent?"text":"password"} placeholder="Current Password" />
                  <button className="pwd-eye" onClick={() => setShowCurrent(!showCurrent)}>
                    {showCurrent ? <FiEyeOff size={14}/> : <FiEye size={14}/>}
                  </button>
                </div>
                <div className="pwd-wrap">
                  <input className="st-input" type={showNew?"text":"password"} placeholder="New Password" />
                  <button className="pwd-eye" onClick={() => setShowNew(!showNew)}>
                    {showNew ? <FiEyeOff size={14}/> : <FiEye size={14}/>}
                  </button>
                </div>
              </div>

              <button
                className={`pwd-btn ${updatedPwd?"success":updatingPwd?"loading":"idle"}`}
                onClick={handlePwd}
                disabled={updatingPwd}
              >
                {updatingPwd ? <><span className="spinner"/> Updating...</> :
                 updatedPwd  ? <><FiCheck size={13}/> Password Updated!</> :
                               <><FiLock size={13}/> Update Password</>}
              </button>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}
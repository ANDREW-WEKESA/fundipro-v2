import { useState, useRef } from "react";
import FundiLayout from "./FundiLayout";
import { Banner } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import api, { errMsg } from "../../lib/api";

function DangerZone() {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function requestDeletion() {
    if (!window.confirm("Are you sure you want to request account deletion? Andrew will review your request and contact you.")) return;
    setLoading(true); setError("");
    try {
      await api.post("/users/tickets", {
        subject: "Account deletion request",
        message: "I would like to request deletion of my FundiPro account and all associated data.",
      });
      setDone(true);
    } catch (err) {
      setError(errMsg(err, "Could not submit request. Please try again."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card border border-bad/30 space-y-3">
      <h2 className="section-title text-bad">Danger Zone</h2>
      {error && <Banner kind="error">{error}</Banner>}
      {done ? (
        <Banner kind="success">Your account deletion request has been submitted. Andrew will contact you shortly.</Banner>
      ) : (
        <>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            Requesting account deletion will notify our team. Your data will be reviewed and deleted within 7 days.
          </p>
          <button onClick={requestDeletion} disabled={loading} className="btn-danger">
            {loading ? "Submitting…" : "Request Account Deletion"}
          </button>
        </>
      )}
    </div>
  );
}

const GOVT_GUIDELINES = [
  { icon:"🏛️", title:"Business Registration", body:"Register your business with the Kenya Business Registration Service (BRS). A sole proprietor can register for as low as KES 950. This gives you a Business Name Certificate, which banks and big clients require." },
  { icon:"🧾", title:"Tax Compliance (KRA PIN)", body:"All businesses must have a KRA PIN number. File your annual returns even if you made no profit — failure to file attracts a penalty of KES 20,000. You can register and file at itax.kra.go.ke." },
  { icon:"🏥", title:"NHIF (National Health Insurance)", body:"Self-employed fundis can join NHIF and pay from KES 500/month for health cover. This protects you and your family when you need medical care." },
  { icon:"💼", title:"NSSF (Pension Contribution)", body:"Contribute to NSSF for your retirement. Self-employed persons can register directly. Even small monthly contributions build up to a real safety net over the years." },
  { icon:"🔧", title:"Trade/Sector Licences", body:"Depending on your trade, you may need a County Business Permit from your County Government (typically KES 2,000–10,000/year). Welders, mechanics, and electricians may need sector-specific certifications." },
  { icon:"📋", title:"Employment Laws (if you have workers)", body:"If you employ others, register with the National Employment Authority. Pay your workers on time, issue payslips, and ensure safe working conditions under the Occupational Safety and Health Act." },
  { icon:"💡", title:"Electricity & Safety", body:"Electrical work must be done by a licensed electrician registered with the Energy and Petroleum Regulatory Authority (EPRA). Non-compliance carries fines and risks to clients." },
  { icon:"🌱", title:"Environmental Compliance", body:"Dispose of waste materials (chemicals, off-cuts, scrap metal) responsibly. Large workshops may need an Environmental Impact Assessment (EIA) from NEMA." },
];

export default function Settings() {
  const { user, setTheme, refreshMe, platformConfig } = useAuth();
  const [pwForm, setPwForm] = useState({ current_password:"", new_password:"", confirm:"" });
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: user?.name || "", trade: user?.trade || "", location: user?.location || "", photo_url: user?.photo_url || "" });
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef(null);

  function handlePhotoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setProfileError("Photo must be under 5MB");
      return;
    }
    
    // Check file type
    if (!file.type.startsWith('image/')) {
      setProfileError("Please upload an image file");
      return;
    }
    
    setUploadingPhoto(true);
    setProfileError("");
    
    const reader = new FileReader();
    reader.onload = (event) => {
      setProfileForm((f) => ({ ...f, photo_url: event.target.result }));
      setUploadingPhoto(false);
    };
    reader.onerror = () => {
      setProfileError("Failed to read image file");
      setUploadingPhoto(false);
    };
    reader.readAsDataURL(file);
  }

  async function saveProfile(e) {
    e.preventDefault(); setProfileError(""); setProfileSuccess(false);
    try { 
      await api.patch("/storefront/me/profile", profileForm); 
      await refreshMe(); 
      setProfileSuccess(true); 
    }
    catch(err) { setProfileError(errMsg(err)); }
  }

  async function changePassword(e) {
    e.preventDefault(); setPwError(""); setPwSuccess(false);
    if (pwForm.new_password !== pwForm.confirm) { setPwError("New passwords do not match."); return; }
    if (pwForm.new_password.length < 6) { setPwError("Password must be at least 6 characters."); return; }
    try { await api.post("/auth/change-password", { current_password: pwForm.current_password, new_password: pwForm.new_password }); setPwSuccess(true); setPwForm({ current_password:"", new_password:"", confirm:"" }); }
    catch(err) { setPwError(errMsg(err)); }
  }

  return (
    <FundiLayout title="Settings">
      <div className="max-w-3xl space-y-8">

        {/* Profile */}
        <div className="card space-y-4">
          <h2 className="section-title">Profile</h2>
          {profileError && <Banner kind="error">{profileError}</Banner>}
          {profileSuccess && <Banner kind="success">Profile updated.</Banner>}
          <form onSubmit={saveProfile} className="space-y-4">
            {/* Profile Photo */}
            <div>
              <label className="label">Profile Photo</label>
              <div className="flex items-center gap-4">
                <div className="relative">
                  {profileForm.photo_url ? (
                    <img 
                      src={profileForm.photo_url} 
                      alt="Profile" 
                      className="h-24 w-24 rounded-full object-cover border-4 border-terracotta/20"
                    />
                  ) : (
                    <div className="h-24 w-24 rounded-full bg-terracotta/20 flex items-center justify-center text-3xl font-bold text-terracotta">
                      {user?.name?.[0]?.toUpperCase() || 'F'}
                    </div>
                  )}
                  {uploadingPhoto && (
                    <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center">
                      <span className="text-white text-xs">Loading...</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <input 
                    ref={fileInputRef}
                    type="file" 
                    accept="image/*" 
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <button 
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn-secondary text-sm"
                    disabled={uploadingPhoto}
                  >
                    📷 {profileForm.photo_url ? 'Change Photo' : 'Upload Photo'}
                  </button>
                  {profileForm.photo_url && (
                    <button 
                      type="button"
                      onClick={() => setProfileForm((f) => ({ ...f, photo_url: '' }))}
                      className="text-xs text-bad hover:underline"
                    >
                      Remove photo
                    </button>
                  )}
                  <p className="text-xs" style={{color:"var(--muted)"}}>Max 5MB • JPG, PNG, GIF</p>
                </div>
              </div>
            </div>
            
            <div className="grid sm:grid-cols-2 gap-3">
              <div><label className="label">Name</label><input className="input" value={profileForm.name} onChange={(e) => setProfileForm((f) => ({...f,name:e.target.value}))}/></div>
              <div><label className="label">Trade</label><input className="input" value={profileForm.trade} onChange={(e) => setProfileForm((f) => ({...f,trade:e.target.value}))}/></div>
            </div>
            <div><label className="label">Location</label><input className="input" value={profileForm.location} onChange={(e) => setProfileForm((f) => ({...f,location:e.target.value}))}/></div>
            <button className="btn-primary">Save profile</button>
          </form>
        </div>

        {/* Appearance */}
        <div className="card space-y-3">
          <h2 className="section-title">Appearance</h2>
          <p className="text-sm" style={{color:"var(--muted)"}}>Switch between light and dark mode. Your preference is saved.</p>
          <div className="flex gap-3">
            <button onClick={() => setTheme("light")} className={`flex-1 py-3 rounded-xl border-2 text-sm font-semibold transition-all ${user?.theme !== "dark" ? "border-terracotta text-terracotta" : "border-transparent"}`} style={{background:"#FBFAF7", color:"#3A2E2A"}}>☀️ Light</button>
            <button onClick={() => setTheme("dark")} className={`flex-1 py-3 rounded-xl border-2 text-sm font-semibold transition-all ${user?.theme === "dark" ? "border-terracotta text-terracotta" : "border-transparent"}`} style={{background:"#1C1917", color:"#F5F0EB"}}>🌙 Dark</button>
          </div>
        </div>

        {/* Change password */}
        <div className="card space-y-4">
          <h2 className="section-title">Change Password</h2>
          {pwError && <Banner kind="error">{pwError}</Banner>}
          {pwSuccess && <Banner kind="success">Password changed successfully.</Banner>}
          <form onSubmit={changePassword} className="space-y-3">
            <div><label className="label">Current password</label><input className="input" type="password" value={pwForm.current_password} onChange={(e) => setPwForm((f) => ({...f,current_password:e.target.value}))} required/></div>
            <div><label className="label">New password</label><input className="input" type="password" value={pwForm.new_password} onChange={(e) => setPwForm((f) => ({...f,new_password:e.target.value}))} required/></div>
            <div><label className="label">Confirm new password</label><input className="input" type="password" value={pwForm.confirm} onChange={(e) => setPwForm((f) => ({...f,confirm:e.target.value}))} required/></div>
            <button className="btn-primary">Update password</button>
          </form>
        </div>

        {/* Support */}
        <div className="card space-y-3">
          <h2 className="section-title">Support & Contact</h2>
          <p className="text-sm" style={{color:"var(--muted)"}}>Need help? Reach Andrew directly:</p>
          <div className="flex flex-col sm:flex-row gap-3">
            <a href={`https://wa.me/254${(platformConfig?.support_whatsapp||"").replace(/^0/,"")}`} target="_blank" rel="noreferrer"
              className="btn-primary flex-1 justify-center">💬 WhatsApp {platformConfig?.support_whatsapp}</a>
            <a href={`mailto:${platformConfig?.support_email}`} className="btn-secondary flex-1 justify-center">✉️ {platformConfig?.support_email}</a>
          </div>
          <p className="text-xs" style={{color:"var(--muted)"}}>You can also share your storefront link on WhatsApp, Facebook, or any social media — your clients can browse and order directly.</p>
        </div>

        {/* Govt guidelines */}
        <div className="card space-y-5">
          <div>
            <h2 className="section-title">🏛️ Kenyan Government Guidelines for Fundis</h2>
            <p className="text-sm mt-1" style={{color:"var(--muted)"}}>Know your rights and obligations as a business owner in Kenya.</p>
          </div>
          {GOVT_GUIDELINES.map((g) => (
            <div key={g.title} className="flex gap-3">
              <span className="text-2xl shrink-0 mt-0.5">{g.icon}</span>
              <div>
                <p className="font-semibold text-sm" style={{color:"var(--ink)"}}>{g.title}</p>
                <p className="text-sm mt-0.5" style={{color:"var(--muted)"}}>{g.body}</p>
              </div>
            </div>
          ))}
          <p className="text-xs" style={{color:"var(--muted)"}}>Sources: Kenya Business Registration Service (BRS), Kenya Revenue Authority (KRA), NHIF, NSSF, EPRA, NEMA. Always consult a licensed professional for advice specific to your situation.</p>
        </div>

        {/* Account Deletion */}
        <DangerZone />
      </div>
    </FundiLayout>
  );
}

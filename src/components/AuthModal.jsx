import React, { useState } from "react";
import { api } from "../api";

const ROLE_OPTIONS = [
  { id: "donor",     label: "Blood Donor",      icon: "volunteer_activism", color: "text-primary",   bg: "bg-primary/10 border-primary" },
  { id: "requester", label: "Patient / Family",  icon: "emergency",          color: "text-red-500",   bg: "bg-red-50 border-red-300" },
  { id: "doctor",    label: "Medical Doctor",    icon: "stethoscope",        color: "text-amber-600", bg: "bg-amber-50 border-amber-300" },
  { id: "hospital",  label: "Hospital Center",   icon: "local_hospital",     color: "text-secondary", bg: "bg-secondary/10 border-secondary" },
  { id: "admin",     label: "System Admin",      icon: "admin_panel_settings",color: "text-tertiary", bg: "bg-tertiary/10 border-tertiary" },
];

const DEMO_CREDENTIALS = {
  donor:     { email: "donor@lifelink.org",     password: "password123", label: "Demo Donor" },
  requester: { email: "requester@lifelink.org", password: "password123", label: "Demo Requester" },
  doctor:    { email: "doctor@lifelink.org",    password: "password123", label: "Demo Doctor" },
  hospital:  { email: "hospital@lifelink.org",  password: "password123", label: "Demo Hospital" },
  admin:     { email: "admin@lifelink.org",     password: "password123", label: "Demo Admin" },
};

export default function AuthModal({ isOpen, onClose, onAuthSuccess, initialRole = "donor" }) {
  const [tab, setTab] = useState("login"); // 'login' or 'register'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: initialRole,
    bloodType: "O+",
    phone: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    medicalLicenseNumber: "",
    hospitalAffiliation: "City Medical Center"
  });

  if (!isOpen) return null;

  const handleDemoLogin = async (roleKey) => {
    setLoading(true);
    setError(null);
    try {
      const creds = DEMO_CREDENTIALS[roleKey];
      const res = await api.login({ email: creds.email, password: creds.password });
      localStorage.setItem("lifelink_token", res.token);
      onAuthSuccess(res.user);
      onClose();
    } catch (err) {
      setError(err.message || "Demo login failed. Please verify seed data is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      let res;
      if (tab === "login") {
        res = await api.login({ email: formData.email, password: formData.password });
      } else {
        res = await api.register(formData);
      }
      localStorage.setItem("lifelink_token", res.token);
      onAuthSuccess(res.user);
      onClose();
    } catch (err) {
      setError(err.message || "Authentication error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-surface-dim rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-outline-variant/30 animate-scaleUp">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-primary-container p-6 text-white relative">
          <button onClick={onClose} className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
          <div className="flex items-center gap-2 mb-1">
            <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
            <span className="font-extrabold text-xl tracking-tight">LifeLink Security Portal</span>
          </div>
          <p className="text-xs text-white/80">
            {tab === "login" ? "Sign in to access emergency response networks" : "Create your role-based LifeLink account"}
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-outline-variant/20 bg-surface-container-lowest">
          <button
            onClick={() => { setTab("login"); setError(null); }}
            className={`flex-1 py-3 text-sm font-bold text-center border-b-2 transition-all ${
              tab === "login" ? "border-primary text-primary bg-primary/5" : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setTab("register"); setError(null); }}
            className={`flex-1 py-3 text-sm font-bold text-center border-b-2 transition-all ${
              tab === "register" ? "border-primary text-primary bg-primary/5" : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Create Account
          </button>
        </div>

        <div className="p-6 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="mb-4 bg-error/10 border border-error/30 text-error p-3 rounded-xl text-xs flex items-center gap-2 animate-shake">
              <span className="material-symbols-outlined text-sm">error</span>
              <span>{error}</span>
            </div>
          )}

          {tab === "login" ? (
            <div className="space-y-6">
              {/* Quick Demo Login */}
              <div>
                <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2.5">
                  ⚡ One-Click Demo Access (Pre-configured Seed Accounts)
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ROLE_OPTIONS.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => handleDemoLogin(r.id)}
                      disabled={loading}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all hover:scale-[1.02] active:scale-95 shadow-sm ${r.bg} ${r.color}`}
                    >
                      <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>{r.icon}</span>
                      {DEMO_CREDENTIALS[r.id].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4 my-2">
                <div className="flex-1 h-px bg-outline-variant/30" />
                <span className="text-xs text-on-surface-variant font-medium">or login with credentials</span>
                <div className="flex-1 h-px bg-outline-variant/30" />
              </div>

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="e.g. donor@lifelink.org"
                    className="w-full px-3 py-2.5 bg-surface-container-low border border-outline-variant rounded-xl text-sm text-on-surface outline-none focus:border-primary transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full px-3 py-2.5 bg-surface-container-low border border-outline-variant rounded-xl text-sm text-on-surface outline-none focus:border-primary transition-all"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-primary to-primary-container text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.01] active:scale-98 transition-all flex items-center justify-center gap-2"
                >
                  {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : null}
                  <span>Sign In to LifeLink</span>
                </button>
              </form>
            </div>
          ) : (
            /* Register Form */
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Role Selection */}
              <div>
                <label className="block text-xs font-bold text-on-surface mb-2">Select Your Role</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ROLE_OPTIONS.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, role: r.id })}
                      className={`p-2.5 rounded-xl border text-left text-xs font-bold transition-all flex items-center gap-2 ${
                        formData.role === r.id ? `${r.bg} shadow-md scale-[1.02]` : "border-outline-variant text-on-surface-variant hover:bg-surface-container-low"
                      }`}
                    >
                      <span className={`material-symbols-outlined text-base ${formData.role === r.id ? r.color : ""}`} style={{ fontVariationSettings: "'FILL' 1" }}>
                        {r.icon}
                      </span>
                      <span>{r.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Basic Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Alex Rivera"
                    className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant rounded-xl text-sm text-on-surface outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@example.com"
                    className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant rounded-xl text-sm text-on-surface outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">Password *</label>
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Create a strong password"
                    className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant rounded-xl text-sm text-on-surface outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant rounded-xl text-sm text-on-surface outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Role-Specific Fields */}
              {(formData.role === "donor" || formData.role === "requester") && (
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">Blood Group *</label>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                    {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setFormData({ ...formData, bloodType: type })}
                        className={`py-2 rounded-lg border text-xs font-bold transition-all ${
                          formData.bloodType === type ? "bg-primary text-white border-primary shadow-sm" : "border-outline-variant text-on-surface hover:bg-surface-container-low"
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {formData.role === "requester" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-red-50/50 rounded-xl border border-red-200">
                  <div>
                    <label className="block text-[11px] font-bold text-red-700 mb-1">Emergency Contact Name</label>
                    <input
                      type="text"
                      value={formData.emergencyContactName}
                      onChange={(e) => setFormData({ ...formData, emergencyContactName: e.target.value })}
                      placeholder="e.g. Carlos Garcia"
                      className="w-full px-3 py-1.5 bg-white border border-red-200 rounded-lg text-xs outline-none focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-red-700 mb-1">Emergency Contact Phone</label>
                    <input
                      type="tel"
                      value={formData.emergencyContactPhone}
                      onChange={(e) => setFormData({ ...formData, emergencyContactPhone: e.target.value })}
                      placeholder="+1 (555) 301-0000"
                      className="w-full px-3 py-1.5 bg-white border border-red-200 rounded-lg text-xs outline-none focus:border-red-500"
                    />
                  </div>
                </div>
              )}

              {formData.role === "doctor" && (
                <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-200 space-y-2">
                  <div>
                    <label className="block text-[11px] font-bold text-amber-800 mb-1">Medical License Number *</label>
                    <input
                      type="text"
                      required
                      value={formData.medicalLicenseNumber}
                      onChange={(e) => setFormData({ ...formData, medicalLicenseNumber: e.target.value })}
                      placeholder="e.g. MD-88291-TX"
                      className="w-full px-3 py-1.5 bg-white border border-amber-200 rounded-lg text-xs outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-amber-800 mb-1">Hospital Affiliation</label>
                    <input
                      type="text"
                      value={formData.hospitalAffiliation}
                      onChange={(e) => setFormData({ ...formData, hospitalAffiliation: e.target.value })}
                      placeholder="e.g. City Medical Center"
                      className="w-full px-3 py-1.5 bg-white border border-amber-200 rounded-lg text-xs outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-primary to-primary-container text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.01] active:scale-98 transition-all flex items-center justify-center gap-2 mt-4"
              >
                {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : null}
                <span>Create & Connect</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

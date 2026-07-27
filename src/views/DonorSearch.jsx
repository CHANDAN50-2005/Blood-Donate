import React, { useState, useEffect, useRef } from "react";
import LiveTicker from "../components/LiveTicker";

// Map Center: Austin, TX
const MAP_CENTER   = [30.2672, -97.7431];
const MAP_ZOOM     = 13;
const HOSPITAL_PINS = [
  { name: "City Hospital",           lat: 30.2756, lng: -97.7400, bloodType: "A+", distance: "0.8 mi" },
  { name: "St. Mary's General",      lat: 30.2580, lng: -97.7500, bloodType: "O-", distance: "2.4 mi" },
  { name: "Pediatric Unit",          lat: 30.2900, lng: -97.7200, bloodType: "O+", distance: "3.2 mi" },
  { name: "Red Cross Center",        lat: 30.2720, lng: -97.7600, bloodType: "B-", distance: "1.5 mi" },
];

export default function DonorSearch({ donors, requests, setActiveView, onNavigate, onOpenDonateModal }) {
  const [searchQuery,       setSearchQuery]       = useState("");
  const [selectedBloodType, setSelectedBloodType] = useState("All Types");
  const [selectedMarker,    setSelectedMarker]    = useState(null);
  const [showTransit,       setShowTransit]       = useState(false);
  const mapRef    = useRef(null);
  const leafletRef = useRef(null);

  const bloodTypes = ["All Types","A+","A-","B+","B-","O+","O-","AB+","AB-"];

  const currentDonors = donors || [
    { id: "d1", name: "Alex Rivera", bloodType: "O+", lat: 30.2672, lng: -97.7431, distance: "1.2 mi", isAvailable: true, totalUnits: 12, rating: 4.9, lastDonated: "3 months ago", verified: true, avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150" },
    { id: "d2", name: "Sarah Chen", bloodType: "A-", lat: 30.2750, lng: -97.7350, distance: "2.5 mi", isAvailable: true, totalUnits: 10, rating: 5.0, lastDonated: "2 months ago", verified: true, avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150" },
    { id: "d3", name: "Marcus Johnson", bloodType: "B+", lat: 30.2550, lng: -97.7550, distance: "3.1 mi", isAvailable: false, totalUnits: 8, rating: 4.8, lastDonated: "5 months ago", verified: true, avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150" },
    { id: "d4", name: "Elena Rostova", bloodType: "AB+", lat: 30.2850, lng: -97.7250, distance: "4.0 mi", isAvailable: true, totalUnits: 15, rating: 4.9, lastDonated: "1 month ago", verified: true, avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150" },
    { id: "d5", name: "David Kim", bloodType: "O-", lat: 30.2600, lng: -97.7600, distance: "1.8 mi", isAvailable: true, totalUnits: 20, rating: 5.0, lastDonated: "4 months ago", verified: true, avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150" }
  ];

  const currentRequests = requests || [
    { id: "req-1", patientName: "Emergency ICU Case #4021", bloodType: "O-", units: 4, hospital: "City Hospital", urgency: "critical", lat: 30.2756, lng: -97.7400 },
    { id: "req-2", patientName: "Pediatric Trauma Ward", bloodType: "A+", units: 2, hospital: "St. Mary's General", urgency: "high", lat: 30.2580, lng: -97.7500 }
  ];

  const handleNav = (target) => {
    const nav = setActiveView || onNavigate;
    if (nav) nav(target);
  };

  const filteredDonors = currentDonors.filter(d => {
    const matchSearch = d.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchType   = selectedBloodType === "All Types" || d.bloodType === selectedBloodType;
    return matchSearch && matchType;
  });

  // Initialize Leaflet map
  useEffect(() => {
    const L = window.L;
    if (!L || !mapRef.current || leafletRef.current) return;

    const map = L.map(mapRef.current, {
      center: MAP_CENTER, zoom: MAP_ZOOM,
      zoomControl: true, scrollWheelZoom: true
    });
    leafletRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19
    }).addTo(map);

    // Donor markers (teal)
    currentDonors.forEach(donor => {
      if (!donor.lat || !donor.lng) return;
      const icon = L.divIcon({
        className: "",
        html: `<div style="background:${donor.isAvailable ? "#006a62" : "#94a3b8"};width:44px;height:44px;border-radius:50%;border:3px solid white;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,0.25);font-weight:800;font-size:11px;color:white;font-family:Plus Jakarta Sans,sans-serif">${donor.bloodType}</div>`,
        iconSize:   [44, 44],
        iconAnchor: [22, 22],
      });
      const marker = L.marker([donor.lat, donor.lng], { icon }).addTo(map);
      marker.on("click", () => setSelectedMarker({ ...donor, type: "donor" }));
    });

    // Hospital markers (red)
    HOSPITAL_PINS.forEach(h => {
      const icon = L.divIcon({
        className: "",
        html: `<div style="background:#b7131a;width:44px;height:44px;border-radius:50%;border:3px solid white;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(183,19,26,0.4);font-weight:800;font-size:11px;color:white;font-family:Plus Jakarta Sans,sans-serif">${h.bloodType}</div>`,
        iconSize:   [44, 44],
        iconAnchor: [22, 22],
      });
      const marker = L.marker([h.lat, h.lng], { icon }).addTo(map);
      marker.on("click", () => setSelectedMarker({ ...h, type: "hospital" }));
    });

    // User location marker
    const userIcon = L.divIcon({
      className: "",
      html: `<div style="background:#1a73e8;width:16px;height:16px;border-radius:50%;border:3px solid white;box-shadow:0 0 0 4px rgba(26,115,232,0.2)"></div>`,
      iconSize:   [16, 16],
      iconAnchor: [8, 8],
    });
    L.marker(MAP_CENTER, { icon: userIcon }).addTo(map).bindPopup("You are here");

    return () => {
      map.remove();
      leafletRef.current = null;
    };
  }, [currentDonors]);

  const handleContactDonor = (donor) => {
    setShowTransit(true);
    setSelectedMarker(null);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Live Network Telemetry Ticker */}
      <LiveTicker region="Donor Locator & Transit Radar · Central Sector" />

      {/* Search & Filters */}
      <section className="bg-white rounded-xl p-8 border border-outline-variant/30 shadow-sm shadow-primary/5">
        <div className="relative max-w-2xl mx-auto mb-6">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-outline">
            <span className="material-symbols-outlined">search</span>
          </div>
          <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search donors by name..."
            className="w-full pl-12 pr-4 py-4 bg-surface-container-low border-2 border-outline-variant focus:border-primary rounded-lg font-body-lg text-body-lg text-on-surface outline-none transition-all" />
        </div>
        <div className="flex flex-wrap gap-2 justify-center">
          {bloodTypes.map(type => (
            <button key={type} onClick={() => setSelectedBloodType(type)}
              className={`px-5 py-2 rounded-full font-label-md text-label-md transition-all active:scale-95 ${
                selectedBloodType === type
                  ? "bg-primary text-on-primary shadow-lg shadow-primary/20 scale-105"
                  : "bg-white border border-outline-variant/50 text-on-surface-variant hover:bg-surface-container-high"
              }`}>
              {type}
            </button>
          ))}
        </div>
      </section>

      {/* Transit Tracker Banner */}
      {showTransit && (
        <div className="flex items-center gap-4 bg-secondary/5 border border-secondary/20 rounded-xl px-5 py-4 animate-slideInDown">
          <div className="w-10 h-10 rounded-full bg-secondary text-white flex items-center justify-center flex-shrink-0 animate-heartbeat">
            <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>directions_car</span>
          </div>
          <div className="flex-1">
            <p className="font-bold text-sm text-secondary">Donor En Route</p>
            <p className="text-xs text-on-surface-variant">David Chen (O-) accepted your request. Estimated arrival: 12 min</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
            <span className="text-xs font-bold text-secondary">Live Tracking</span>
          </div>
          <button onClick={() => setShowTransit(false)} className="text-on-surface-variant hover:text-on-surface">
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>
      )}

      {/* Map & Donor List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Leaflet Map */}
        <div className="col-span-12 lg:col-span-8 h-[420px] md:h-[500px] relative rounded-xl overflow-hidden border border-outline-variant/20 shadow-md">
          <div ref={mapRef} className="w-full h-full" />

          {/* Map legend */}
          <div className="absolute bottom-4 left-4 z-[400] flex flex-col gap-2">
            <div className="bg-white/90 backdrop-blur-sm px-3 py-2 rounded-lg border border-outline-variant/20 flex items-center gap-2 shadow-sm">
              <div className="w-3 h-3 rounded-full bg-secondary flex-shrink-0" />
              <span className="text-xs font-semibold text-on-surface">Donors ({currentDonors.length})</span>
            </div>
            <div className="bg-white/90 backdrop-blur-sm px-3 py-2 rounded-lg border border-outline-variant/20 flex items-center gap-2 shadow-sm">
              <div className="w-3 h-3 rounded-full bg-primary flex-shrink-0" />
              <span className="text-xs font-semibold text-on-surface">Hospitals ({HOSPITAL_PINS.length})</span>
            </div>
          </div>

          {/* Marker popup */}
          {selectedMarker && (
            <div className="absolute top-4 left-4 z-[400] max-w-[260px] bg-white/95 backdrop-blur-md p-4 rounded-xl border border-outline-variant/30 shadow-2xl animate-scaleUp">
              <button onClick={() => setSelectedMarker(null)} className="absolute top-2 right-2 text-on-surface-variant hover:text-on-surface">
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
              <div className="flex items-center gap-2 mb-2">
                <span className={`w-3 h-3 rounded-full ${selectedMarker.type === "donor" ? "bg-secondary" : "bg-primary"}`} />
                <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
                  {selectedMarker.type === "donor" ? "Active Donor" : "Hospital"}
                </span>
              </div>
              <h4 className="font-bold text-sm text-on-surface mb-1">{selectedMarker.name}</h4>
              <p className="text-xs text-on-surface-variant mb-1">{selectedMarker.distance} · Blood Type: {selectedMarker.bloodType}</p>
              {selectedMarker.type === "donor" && (
                <p className="text-xs text-on-surface-variant mb-2">
                  {selectedMarker.isAvailable ? "✅ Available" : "❌ Unavailable"} · {selectedMarker.lastDonated}
                </p>
              )}
              {selectedMarker.type === "donor" ? (
                <button onClick={() => handleContactDonor(selectedMarker)}
                  className="w-full bg-secondary text-white font-bold py-2 rounded-lg text-xs hover:bg-secondary/90 transition-colors">
                  Request Donation
                </button>
              ) : (
                <button onClick={() => {
                  const req = currentRequests.find(r => r.hospital.includes(selectedMarker.name.split(" ")[0]));
                  if (req && onOpenDonateModal) onOpenDonateModal(req);
                }}
                  className="w-full bg-primary text-white font-bold py-2 rounded-lg text-xs hover:bg-primary/95 transition-colors">
                  Respond & Donate
                </button>
              )}
            </div>
          )}
        </div>

        {/* Nearby Donors List */}
        <div className="col-span-12 lg:col-span-4 bg-white rounded-xl shadow-md border border-outline-variant/20 p-6 flex flex-col max-h-[500px]">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-headline-md text-headline-md text-on-surface">Nearby Donors</h2>
            <span className="text-xs text-on-surface-variant">{filteredDonors.length} found</span>
          </div>
          <div className="flex-1 overflow-y-auto pr-2 space-y-3">
            {filteredDonors.length > 0 ? (
              filteredDonors.map((donor) => (
                <div key={donor.id}
                  onClick={() => handleContactDonor(donor)}
                  className="p-4 rounded-xl bg-surface-container-low border border-transparent hover:border-primary/20 transition-all cursor-pointer flex items-center gap-3 group">
                  <div className="relative flex-shrink-0">
                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-sm">
                      <img className="w-full h-full object-cover" alt={donor.name} src={donor.avatarUrl} />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm text-[8px] font-bold text-white"
                      style={{ background: donor.isAvailable ? "#006a62" : "#94a3b8" }}>
                      {donor.bloodType}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-label-md text-label-md text-on-surface group-hover:text-primary transition-colors truncate">{donor.name}</h3>
                      {donor.verified && <span className="material-symbols-outlined text-secondary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>}
                    </div>
                    <p className="text-on-surface-variant text-xs flex items-center gap-1">
                      <span className="material-symbols-outlined text-[12px]">location_on</span>
                      {donor.distance}
                    </p>
                    <p className="text-[10px] text-on-surface-variant/70">{donor.lastDonated}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <div className="flex items-center gap-1 text-primary">
                      <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                      <span className="text-xs font-bold">{donor.rating}</span>
                    </div>
                    <div className={`w-2 h-2 rounded-full ${donor.isAvailable ? "bg-green-400 animate-pulse" : "bg-gray-300"}`} />
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-on-surface-variant py-12">
                <span className="material-symbols-outlined text-4xl mb-2 opacity-40">person_off</span>
                <p className="text-sm">No matching donors found in your area.</p>
              </div>
            )}
          </div>
          <button onClick={() => handleNav("requester")}
            className="mt-6 w-full py-4 bg-primary text-on-primary rounded-lg font-headline-md text-[18px] shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2">
            <span className="material-symbols-outlined">campaign</span>
            Make Urgent Request
          </button>
        </div>
      </div>

      {/* Community Progress */}
      <div className="bg-secondary-container/20 rounded-xl p-8 border border-secondary-container/50">
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="flex-1">
            <h2 className="font-headline-lg text-headline-lg text-on-surface mb-4">Your Community is Pulsing!</h2>
            <p className="text-on-surface-variant text-body-lg mb-6 leading-relaxed">
              Local hospitals in Austin are currently at 84% capacity. Join 2,400 heroes today and save lives.
            </p>
            <div className="w-full h-4 bg-surface-container-highest rounded-full overflow-hidden mb-2">
              <div className="h-full bg-gradient-to-r from-primary to-primary-container w-[84%] rounded-full shadow-[0_0_15px_rgba(183,19,26,0.3)] transition-all duration-1000" />
            </div>
            <div className="flex justify-between text-label-md font-label-md text-on-surface-variant">
              <span>Low Supply</span><span>Sufficient</span>
            </div>
          </div>
          <div className="w-32 h-32 rounded-full bg-white flex items-center justify-center shadow-inner relative overflow-hidden group">
            <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition-colors" />
            <div className="text-center z-10">
              <span className="block font-headline-xl text-[32px] text-primary">84%</span>
              <span className="text-[10px] font-bold uppercase text-on-surface-variant">Goal</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

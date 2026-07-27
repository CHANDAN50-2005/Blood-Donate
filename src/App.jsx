import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Landing from "./views/Landing";
import Dashboard from "./views/Dashboard";
import RequesterDashboard from "./views/RequesterDashboard";
import DoctorDashboard from "./views/DoctorDashboard";
import HospitalConsole from "./views/HospitalConsole";
import AdminDashboard from "./views/AdminDashboard";
import MapView from "./views/MapView";
import Profile from "./views/Profile";
import DonorSearch from "./views/DonorSearch";
import RequestFlow from "./views/RequestFlow";
import AuthModal from "./components/AuthModal";
import AIAssistantModal from "./components/AIAssistantModal";
import ChatWidget from "./components/ChatWidget";
import { api } from "./api";
import { socketService } from "./services/socket";

export default function App() {
  const [currentView, setCurrentView] = useState("landing");
  const [user, setUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialRole, setAuthInitialRole] = useState("donor");
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [chatRequest, setChatRequest] = useState(null); // When open, holds activeRequest
  const [selectedMapRequest, setSelectedMapRequest] = useState(null);

  useEffect(() => {
    // Try to load user from localStorage or API session
    const token = localStorage.getItem("lifelink_token");
    const savedUser = localStorage.getItem("lifelink_user");
    if (token && savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        socketService.connect(parsed._id || parsed.id || "user", parsed.role || "donor");
      } catch (e) {
        console.error("Session restore error:", e);
      }
    } else {
      // Connect as demo guest to receive public broadcast alerts
      socketService.connect("guest-" + Math.floor(Math.random() * 10000), "guest");
    }

    return () => {
      socketService.disconnect();
    };
  }, []);

  const handleAuthSuccess = (userData, token) => {
    setUser(userData);
    localStorage.setItem("lifelink_token", token);
    localStorage.setItem("lifelink_user", JSON.stringify(userData));
    socketService.connect(userData._id || userData.id || "user", userData.role || "donor");
    
    // Navigate based on role
    if (userData.role === "requester") setCurrentView("requester");
    else if (userData.role === "doctor") setCurrentView("doctor");
    else if (userData.role === "hospital") setCurrentView("hospital");
    else if (userData.role === "admin") setCurrentView("admin");
    else setCurrentView("dashboard"); // Donor hub
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("lifelink_token");
    localStorage.removeItem("lifelink_user");
    socketService.disconnect();
    socketService.connect("guest-" + Math.floor(Math.random() * 10000), "guest");
    setCurrentView("landing");
  };

  const handleSelectRoleFromLanding = (role) => {
    if (!user) {
      setAuthInitialRole(role || "donor");
      setAuthModalOpen(true);
      return;
    }
    // Switch view to requested portal if user is logged in
    if (role === "requester") setCurrentView("requester");
    else if (role === "doctor") setCurrentView("doctor");
    else if (role === "hospital") setCurrentView("hospital");
    else if (role === "admin") setCurrentView("admin");
    else setCurrentView("dashboard");
  };

  const handleOpenChat = (req) => {
    setChatRequest(req || { _id: "general-dispatch", patientName: "Emergency Network Dispatch", bloodType: "O-" });
  };

  const handleNavigateToMap = (req) => {
    setSelectedMapRequest(req || null);
    setCurrentView("map");
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-container-lowest text-on-surface font-sans selection:bg-primary/20 selection:text-primary">
      
      {/* Main Navigation Header */}
      <Header
        activeTab={currentView}
        setActiveTab={(view) => setCurrentView(view)}
        currentView={currentView}
        onNavigate={(view) => setCurrentView(view)}
        appRole={user?.role || "donor"}
        setAppRole={(role) => handleSelectRoleFromLanding(role)}
        user={user}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
        onOpenAI={() => setAiModalOpen(true)}
      />

      {/* Main Content View */}
      <main className="flex-1 pb-16">
        {(currentView === "landing" || currentView === "home") && (
          <Landing
            onSelectRole={handleSelectRoleFromLanding}
            onOpenAuth={() => setAuthModalOpen(true)}
            onOpenAI={() => setAiModalOpen(true)}
          />
        )}

        {currentView === "dashboard" && (
          <Dashboard
            user={user}
            onUpdateUser={(up) => {
              setUser(up);
              localStorage.setItem("lifelink_user", JSON.stringify(up));
            }}
            onOpenChat={handleOpenChat}
            onNavigateToMap={handleNavigateToMap}
          />
        )}

        {(currentView === "requester" || currentView === "request") && (
          <RequesterDashboard
            user={user}
            onRequestCreated={(req) => handleOpenChat(req)}
            onOpenChat={handleOpenChat}
          />
        )}

        {currentView === "doctor" && (
          <DoctorDashboard
            user={user}
            onOpenChat={handleOpenChat}
          />
        )}

        {currentView === "hospital" && (
          <HospitalConsole
            user={user}
            onOpenChat={handleOpenChat}
          />
        )}

        {currentView === "admin" && (
          <AdminDashboard
            user={user}
          />
        )}

        {currentView === "map" && (
          <MapView
            selectedRequest={selectedMapRequest}
            onBack={() => setCurrentView(user?.role === "requester" ? "requester" : "dashboard")}
          />
        )}

        {currentView === "search" && (
          <DonorSearch
            donors={null}
            requests={null}
            setActiveView={(view) => setCurrentView(view)}
            onNavigate={(view) => setCurrentView(view)}
            onOpenDonateModal={(req) => handleNavigateToMap(req)}
          />
        )}

        {currentView === "profile" && (
          <Profile
            user={user}
            history={null}
            leaderboard={null}
            setActiveView={(view) => setCurrentView(view)}
            onNavigate={(view) => setCurrentView(view)}
            onOpenScheduleModal={() => alert("Donation appointment scheduling window opened!")}
            onUpdateUser={(up) => {
              setUser(up);
              localStorage.setItem("lifelink_user", JSON.stringify(up));
            }}
          />
        )}

        {currentView === "flow" && (
          <RequestFlow
            user={user}
            onSubmitRequest={(data) => {
              alert("Emergency Request Broadcasted!");
              setCurrentView("requester");
            }}
            setActiveView={(view) => setCurrentView(view)}
            onNavigate={(view) => setCurrentView(view)}
          />
        )}
      </main>

      {/* Footer */}
      <Footer
        activeView={currentView}
        setActiveView={(view) => setCurrentView(view)}
        currentView={currentView}
        onNavigate={(view) => setCurrentView(view)}
      />

      {/* Modals & Popups */}
      {authModalOpen && (
        <AuthModal
          isOpen={authModalOpen}
          initialRole={authInitialRole}
          onClose={() => setAuthModalOpen(false)}
          onAuthSuccess={handleAuthSuccess}
        />
      )}

      {aiModalOpen && (
        <AIAssistantModal
          isOpen={aiModalOpen}
          onClose={() => setAiModalOpen(false)}
          user={user}
        />
      )}

      {chatRequest && (
        <ChatWidget
          activeRequest={chatRequest}
          currentUser={user}
          onClose={() => setChatRequest(null)}
        />
      )}

    </div>
  );
}

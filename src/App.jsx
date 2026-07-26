import React, { useState, useEffect } from "react";
import { api } from "./api";

// Layout
import Header from "./components/Header";

// Modals
import {
  ScheduleDonationModal,
  DonateConfirmationModal,
  EligibilityQuizModal,
  CampRegistrationModal,
} from "./components/Modals";

// Overlay Panels
import NotificationPanel from "./components/NotificationPanel";
import ChatWidget        from "./components/ChatWidget";

// Role-Based Views
import Landing          from "./views/Landing";
import Dashboard        from "./views/Dashboard";
import DonorSearch      from "./views/DonorSearch";
import RequestFlow      from "./views/RequestFlow";
import Profile          from "./views/Profile";
import DonorCard        from "./views/DonorCard";
import HospitalConsole  from "./views/HospitalConsole";
import AdminDashboard   from "./views/AdminDashboard";

function App() {
  const [appRole,    setAppRole]    = useState(null);  // null = landing screen
  const [activeView, setActiveView] = useState("home");
  const [isLoading,  setIsLoading]  = useState(true);

  const [state, setState] = useState({
    user: {},
    donors: [],
    requests: [],
    history: [],
    hospital: {},
    adminData: {},
    notifications: [],
    chat: { messages: [] },
    camps: [],
    leaderboard: []
  });

  // Modal state
  const [modalSchedule,     setModalSchedule]     = useState(false);
  const [modalDonate,       setModalDonate]       = useState(false);
  const [modalEligibility,  setModalEligibility]  = useState(false);
  const [modalCamp,         setModalCamp]         = useState(false);
  const [selectedRequest,   setSelectedRequest]   = useState(null);
  const [selectedCamp,      setSelectedCamp]      = useState(null);

  // Panel state
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [showChat,       setShowChat]       = useState(false);

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [
          user, donors, requests, history, hospital, adminData, notifications, chat, camps, leaderboard
        ] = await Promise.all([
          api.getUser(),
          api.getDonors(),
          api.getRequests(),
          api.getHistory(),
          api.getHospital(),
          api.getAdminData(),
          api.getNotifications(),
          api.getChat(),
          api.getCamps(),
          api.getLeaderboard()
        ]);
        
        setState({
          user, donors, requests, history, hospital, adminData, notifications, chat, camps, leaderboard
        });
      } catch (error) {
        console.error("Failed to load data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Auto-add notification every ~30s (simulated live)
  useEffect(() => {
    if (!appRole) return;
    const AUTO_NOTIFS = [
      { type: "critical", icon: "emergency",      title: "New Emergency Alert!",    body: "Pediatric Unit urgently needs AB+ blood donors.",  time: "just now",  read: false },
      { type: "points",   icon: "star",           title: "Points Milestone!",       body: "You're 400 points away from your next reward.",     time: "just now",  read: false },
      { type: "match",    icon: "person_check",   title: "Donor Nearby!",           body: "Elena Sofia (AB-) just became available near you.", time: "just now",  read: false },
    ];
    const t = setInterval(async () => {
      const pick = AUTO_NOTIFS[Math.floor(Math.random() * AUTO_NOTIFS.length)];
      try {
        const newNotif = await api.createNotification(pick);
        setState(prev => ({
          ...prev, 
          notifications: [newNotif, ...prev.notifications].slice(0, 20)
        }));
      } catch (err) { console.error(err); }
    }, 30000);
    return () => clearInterval(t);
  }, [appRole]);

  // ─── State updaters ──────────────────────────────────────────────────────────

  const updateUser = async (newUser) => {
    try {
      const updated = await api.updateUser(newUser);
      setState(prev => ({ ...prev, user: updated }));
    } catch (err) { console.error(err); }
  };

  const handleResetData = () => {
    // Note: Since this is now a real DB, reset could trigger seed script or we can just reload.
    // For now, we'll just reload.
    window.location.reload();
  };

  const handleDonate = async ({ hospital, requestId, bloodType }) => {
    try {
      const newEntryData = {
        hospital,
        date:     new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
        type:     "Whole Blood",
        impact:   "Saves 3 Lives",
        status:   "Completed"
      };
      
      const updatedUserParams = {
        ...state.user,
        totalUnits:     (state.user.totalUnits || 0) + 1,
        livesSaved:     (state.user.livesSaved || 0) + 3,
        rewardPoints:   (state.user.rewardPoints || 0) + 200,
        daysToEligibility: 56,
      };

      const notifData = {
        type: "match",
        icon: "volunteer_activism",
        title: "Donation Recorded!",
        body: `Your donation at ${hospital} has been confirmed. +200 VitalPoints awarded!`,
        time: "just now",
        read: false
      };

      const reqToUpdate = state.requests.find(r => r._id === requestId || r.id === requestId);
      
      const [newEntry, updatedUser, notif] = await Promise.all([
        api.createHistory(newEntryData),
        api.updateUser(updatedUserParams),
        api.createNotification(notifData),
        reqToUpdate ? api.updateRequest(requestId, { lifecycle: "matched", matchedDonors: (reqToUpdate.matchedDonors || 0) + 1 }) : Promise.resolve()
      ]);

      const updatedRequests = await api.getRequests();

      setState(prev => ({
        ...prev,
        user: updatedUser,
        history: [newEntry, ...prev.history],
        requests: updatedRequests,
        notifications: [notif, ...prev.notifications]
      }));

      setShowChat(true);
    } catch (err) { console.error(err); }
  };

  const handleSchedule = async ({ hospital, date, time, type }) => {
    try {
      const notifData = {
        type: "schedule",
        icon: "calendar_check",
        title: "Donation Scheduled!",
        body: `Confirmed at ${hospital} on ${date} at ${time}.`,
        time: "just now",
        read: false
      };
      const notif = await api.createNotification(notifData);
      setState(prev => ({
        ...prev,
        notifications: [notif, ...prev.notifications],
      }));
    } catch (err) { console.error(err); }
  };

  const handleSubmitRequest = async (newRequest) => {
    try {
      const created = await api.createRequest(newRequest);
      setState(prev => ({ ...prev, requests: [created, ...prev.requests] }));
    } catch (err) { console.error(err); }
  };

  const handleUpdateHospital = async (updatedHospital) => {
    try {
      const updated = await api.updateHospital(updatedHospital);
      setState(prev => ({ ...prev, hospital: updated }));
    } catch (err) { console.error(err); }
  };

  const handleRegisterCamp = async ({ campId, slot, name, phone }) => {
    try {
      const camp = state.camps.find(c => c._id === campId || c.id === campId);
      if (!camp) return;

      const updatedCamp = await api.updateCamp(campId, {
        registered: true,
        slotsBooked: camp.slotsBooked + 1
      });

      const notifData = {
        type: "schedule",
        icon: "event",
        title: "Camp Registration Confirmed!",
        body: `You're registered for a blood drive at ${slot}. See you there!`,
        time: "just now",
        read: false
      };
      const notif = await api.createNotification(notifData);

      setState(prev => ({
        ...prev,
        camps: prev.camps.map(c => c._id === campId ? updatedCamp : c),
        notifications: [notif, ...prev.notifications],
      }));
    } catch (err) { console.error(err); }
  };

  const handleDismissNotif = async (id) => {
    try {
      await api.dismissNotification(id);
      setState(prev => ({ ...prev, notifications: prev.notifications.filter(n => n._id !== id && n.id !== id) }));
    } catch (err) { console.error(err); }
  };

  const handleDismissAllNotifs = async () => {
    try {
      await api.dismissAllNotifications();
      setState(prev => ({ ...prev, notifications: prev.notifications.map(n => ({ ...n, read: true })) }));
    } catch (err) { console.error(err); }
  };

  const handleSendChat = async (text) => {
    try {
      const userMsgData = {
        sender: "user",
        text,
        time:  new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
        isBot: false
      };
      await api.sendChatMessage(userMsgData);
      
      setState(prev => ({
        ...prev,
        chat: { ...prev.chat, messages: [...prev.chat.messages, userMsgData] }
      }));

      // Auto-reply after 1.2s
      setTimeout(async () => {
        const botReplyData = {
          sender: "bot",
          text:   "✅ Message delivered to City Medical Center. A coordinator will follow up shortly.",
          time:   new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
          isBot:  true
        };
        await api.sendChatMessage(botReplyData);
        setState(prev => ({
          ...prev,
          chat: { ...prev.chat, messages: [...prev.chat.messages, botReplyData] }
        }));
      }, 1200);

    } catch (err) { console.error(err); }
  };

  // Notification count (unread)
  const unreadCount = state.notifications.filter(n => !n.read).length;

  if (isLoading) {
    return (
      <div className="min-h-svh flex flex-col items-center justify-center bg-background">
        <div className="w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin mb-4" />
        <h2 className="text-xl font-bold text-on-surface">Connecting to VitalPulse Network...</h2>
      </div>
    );
  }

  // ─── Landing (role selection) ────────────────────────────────────────────────
  if (!appRole) {
    return <Landing onSelectRole={(role) => { setAppRole(role); setActiveView("home"); }} />;
  }

  // ─── Default home view per role ──────────────────────────────────────────────
  const effectiveView = activeView === "home"
    ? appRole === "hospital" ? "hospital-console"
    : appRole === "admin"    ? "admin"
    : "home"
    : activeView;

  return (
    <div className="flex flex-col min-h-svh bg-background">
      {/* Fixed Header */}
      <Header
        activeView={activeView}
        setActiveView={setActiveView}
        user={state.user}
        onResetData={handleResetData}
        appRole={appRole}
        onSwitchRole={(role) => { setAppRole(role); setActiveView("home"); }}
        notifCount={unreadCount}
        onOpenNotif={() => setShowNotifPanel(true)}
      />

      {/* Main Content */}
      <main className="flex-1 pt-16">
        <div className="max-w-7xl mx-auto px-gutter py-8">

          {/* ─── Donor views ────────────────────────────── */}
          {effectiveView === "home" && (
            <Dashboard
              user={state.user}
              requests={state.requests}
              camps={state.camps}
              setActiveView={setActiveView}
              onOpenScheduleModal={() => setModalSchedule(true)}
              onOpenDonateModal={(req) => { setSelectedRequest(req); setModalDonate(true); }}
              onOpenEligibilityModal={() => setModalEligibility(true)}
              onOpenCampModal={(camp) => { setSelectedCamp(camp); setModalCamp(true); }}
            />
          )}
          {effectiveView === "search" && (
            <DonorSearch
              donors={state.donors}
              requests={state.requests}
              setActiveView={setActiveView}
              onOpenDonateModal={(req) => { setSelectedRequest(req); setModalDonate(true); }}
            />
          )}
          {effectiveView === "request" && (
            <RequestFlow
              user={state.user}
              onSubmitRequest={handleSubmitRequest}
              setActiveView={setActiveView}
            />
          )}
          {effectiveView === "profile" && (
            <Profile
              user={state.user}
              history={state.history}
              leaderboard={state.leaderboard}
              setActiveView={setActiveView}
              onOpenScheduleModal={() => setModalSchedule(true)}
              onUpdateUser={updateUser}
            />
          )}
          {effectiveView === "donor-card" && (
            <DonorCard user={state.user} setActiveView={setActiveView} />
          )}

          {/* ─── Hospital view ──────────────────────────── */}
          {effectiveView === "hospital-console" && (
            <HospitalConsole
              hospital={state.hospital}
              onUpdateHospital={handleUpdateHospital}
            />
          )}

          {/* ─── Admin view ─────────────────────────────── */}
          {effectiveView === "admin" && (
            <AdminDashboard
              adminData={state.adminData}
              onApprove={(id) => { /* handled internally */ }}
              onReject={(id) => { /* handled internally */ }}
              onDismissFlag={(id) => { /* handled internally */ }}
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation (Donor only) */}
      {appRole === "donor" && (
        <nav className="fixed bottom-0 left-0 right-0 z-40 bg-surface border-t border-outline-variant/20 px-4 py-2 flex items-center justify-around md:hidden shadow-lg shadow-black/10">
          {[
            { id: "home",    icon: "home",          label: "Home"    },
            { id: "search",  icon: "person_search",  label: "Search"  },
            { id: "request", icon: "campaign",       label: "Donate"  },
            { id: "profile", icon: "account_circle", label: "Profile" },
          ].map(item => (
            <button key={item.id} onClick={() => setActiveView(item.id)}
              className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg transition-all active:scale-90 ${
                activeView === item.id ? "text-primary" : "text-on-surface-variant"
              }`}>
              <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: activeView === item.id ? "'FILL' 1" : "'FILL' 0" }}>
                {item.icon}
              </span>
              <span className="text-[10px] font-bold">{item.label}</span>
            </button>
          ))}
        </nav>
      )}

      {/* ─── Overlays & Modals ─────────────────────────── */}

      {/* Notification Panel */}
      {showNotifPanel && (
        <NotificationPanel
          notifications={state.notifications}
          onClose={() => setShowNotifPanel(false)}
          onDismiss={handleDismissNotif}
          onDismissAll={handleDismissAllNotifs}
        />
      )}

      {/* Chat Widget */}
      {showChat && (
        <ChatWidget
          messages={state.chat.messages}
          onSend={handleSendChat}
          onClose={() => setShowChat(false)}
          requestInfo={selectedRequest}
        />
      )}

      {/* Modals */}
      <ScheduleDonationModal
        isOpen={modalSchedule}
        onClose={() => setModalSchedule(false)}
        onSchedule={handleSchedule}
        requests={state.requests}
      />
      <DonateConfirmationModal
        isOpen={modalDonate}
        onClose={() => setModalDonate(false)}
        onDonate={handleDonate}
        selectedRequest={selectedRequest}
      />
      <EligibilityQuizModal
        isOpen={modalEligibility}
        onClose={() => setModalEligibility(false)}
      />
      <CampRegistrationModal
        isOpen={modalCamp}
        onClose={() => setModalCamp(false)}
        camp={selectedCamp}
        onRegister={handleRegisterCamp}
      />
    </div>
  );
}

export default App;

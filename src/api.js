const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const handleResponse = async (res) => {
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || err.message || `Error ${res.status}`);
  }
  return res.json();
};

export const api = {
  // Users
  getUser: () => fetch(`${API_URL}/users/me`).then(handleResponse),
  updateUser: (data) => fetch(`${API_URL}/users/me`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  }).then(handleResponse),
  getDonors: () => fetch(`${API_URL}/donors`).then(handleResponse),

  // Requests
  getRequests: () => fetch(`${API_URL}/requests`).then(handleResponse),
  createRequest: (data) => fetch(`${API_URL}/requests`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  }).then(handleResponse),
  updateRequest: (id, data) => fetch(`${API_URL}/requests/${id}`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  }).then(handleResponse),

  // History
  getHistory: () => fetch(`${API_URL}/history`).then(handleResponse),
  createHistory: (data) => fetch(`${API_URL}/history`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  }).then(handleResponse),

  // Hospital
  getHospital: () => fetch(`${API_URL}/hospital`).then(handleResponse),
  updateHospital: (data) => fetch(`${API_URL}/hospital`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  }).then(handleResponse),

  // Admin
  getAdminData: () => fetch(`${API_URL}/admin`).then(handleResponse),

  // Notifications
  getNotifications: () => fetch(`${API_URL}/notifications`).then(handleResponse),
  createNotification: (data) => fetch(`${API_URL}/notifications`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  }).then(handleResponse),
  dismissNotification: (id) => fetch(`${API_URL}/notifications/dismiss/${id}`, { method: 'PUT' }).then(handleResponse),
  dismissAllNotifications: () => fetch(`${API_URL}/notifications/dismissAll`, { method: 'PUT' }).then(handleResponse),

  // Chat
  getChat: () => fetch(`${API_URL}/chat`).then(handleResponse),
  sendChatMessage: (data) => fetch(`${API_URL}/chat/messages`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  }).then(handleResponse),

  // Camps
  getCamps: () => fetch(`${API_URL}/camps`).then(handleResponse),
  updateCamp: (id, data) => fetch(`${API_URL}/camps/${id}`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  }).then(handleResponse),

  // Leaderboard
  getLeaderboard: () => fetch(`${API_URL}/leaderboard`).then(handleResponse),
};

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('lifelink_token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const handleResponse = async (res) => {
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || err.message || `Error ${res.status}`);
  }
  return res.json();
};

export const api = {
  // ─── Authentication ────────────────────────────────────────────────────────
  login: (data) => fetch(`${API_URL}/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  }).then(handleResponse),

  register: (data) => fetch(`${API_URL}/auth/register`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  }).then(handleResponse),

  getMe: () => fetch(`${API_URL}/auth/me`, { headers: getHeaders() }).then(handleResponse),

  // ─── Users & Roles ─────────────────────────────────────────────────────────
  getUser: () => fetch(`${API_URL}/users/me`, { headers: getHeaders() }).then(handleResponse),
  updateUser: (data) => fetch(`${API_URL}/users/me`, {
    method: 'PUT', headers: getHeaders(), body: JSON.stringify(data)
  }).then(handleResponse),
  getDonors: () => fetch(`${API_URL}/donors`, { headers: getHeaders() }).then(handleResponse),
  getUsersByRole: (role) => fetch(`${API_URL}/users/role/${role}`, { headers: getHeaders() }).then(handleResponse),

  // ─── AI Integration Endpoints ──────────────────────────────────────────────
  rankDonors: (request) => fetch(`${API_URL}/ai/rank`, {
    method: 'POST', headers: getHeaders(), body: JSON.stringify({ request })
  }).then(handleResponse),

  prioritizeRequest: (requestData) => fetch(`${API_URL}/ai/prioritize`, {
    method: 'POST', headers: getHeaders(), body: JSON.stringify({ requestData })
  }).then(handleResponse),

  answerFaq: (query) => fetch(`${API_URL}/ai/faq`, {
    method: 'POST', headers: getHeaders(), body: JSON.stringify({ query })
  }).then(handleResponse),

  predictShortages: () => fetch(`${API_URL}/ai/predict-shortages`, { headers: getHeaders() }).then(handleResponse),

  checkDuplicate: (requestData) => fetch(`${API_URL}/ai/check-duplicate`, {
    method: 'POST', headers: getHeaders(), body: JSON.stringify({ requestData })
  }).then(handleResponse),

  // ─── Emergency Requests ────────────────────────────────────────────────────
  getRequests: () => fetch(`${API_URL}/requests`, { headers: getHeaders() }).then(handleResponse),
  createRequest: (data) => fetch(`${API_URL}/requests`, {
    method: 'POST', headers: getHeaders(), body: JSON.stringify(data)
  }).then(handleResponse),
  updateRequest: (id, data) => fetch(`${API_URL}/requests/${id}`, {
    method: 'PUT', headers: getHeaders(), body: JSON.stringify(data)
  }).then(handleResponse),
  verifyRequestByDoctor: (id) => fetch(`${API_URL}/requests/verify/${id}`, {
    method: 'POST', headers: getHeaders()
  }).then(handleResponse),
  completeDonation: (id, data) => fetch(`${API_URL}/requests/complete/${id}`, {
    method: 'POST', headers: getHeaders(), body: JSON.stringify(data || {})
  }).then(handleResponse),

  // ─── History & Records ─────────────────────────────────────────────────────
  getHistory: () => fetch(`${API_URL}/history`, { headers: getHeaders() }).then(handleResponse),
  createHistory: (data) => fetch(`${API_URL}/history`, {
    method: 'POST', headers: getHeaders(), body: JSON.stringify(data)
  }).then(handleResponse),

  // ─── Hospital ──────────────────────────────────────────────────────────────
  getHospital: () => fetch(`${API_URL}/hospital`, { headers: getHeaders() }).then(handleResponse),
  updateHospital: (data) => fetch(`${API_URL}/hospital`, {
    method: 'PUT', headers: getHeaders(), body: JSON.stringify(data)
  }).then(handleResponse),

  // ─── Admin & Governance ────────────────────────────────────────────────────
  getAdminData: () => fetch(`${API_URL}/admin`, { headers: getHeaders() }).then(handleResponse),
  verifyEntity: (id, type) => fetch(`${API_URL}/admin/verify/${id}`, {
    method: 'PUT', headers: getHeaders(), body: JSON.stringify({ type })
  }).then(handleResponse),
  suspendUser: (id) => fetch(`${API_URL}/admin/suspend/${id}`, {
    method: 'PUT', headers: getHeaders()
  }).then(handleResponse),

  // ─── Notifications ─────────────────────────────────────────────────────────
  getNotifications: () => fetch(`${API_URL}/notifications`, { headers: getHeaders() }).then(handleResponse),
  createNotification: (data) => fetch(`${API_URL}/notifications`, {
    method: 'POST', headers: getHeaders(), body: JSON.stringify(data)
  }).then(handleResponse),
  dismissNotification: (id) => fetch(`${API_URL}/notifications/dismiss/${id}`, {
    method: 'PUT', headers: getHeaders()
  }).then(handleResponse),
  dismissAllNotifications: () => fetch(`${API_URL}/notifications/dismissAll`, {
    method: 'PUT', headers: getHeaders()
  }).then(handleResponse),

  // ─── Chat ──────────────────────────────────────────────────────────────────
  getChat: (requestId) => fetch(`${API_URL}/chat${requestId ? `?requestId=${requestId}` : ''}`, { headers: getHeaders() }).then(handleResponse),
  sendChatMessage: (data) => fetch(`${API_URL}/chat/messages`, {
    method: 'POST', headers: getHeaders(), body: JSON.stringify(data)
  }).then(handleResponse),

  // ─── Camps & Leaderboard ───────────────────────────────────────────────────
  getCamps: () => fetch(`${API_URL}/camps`, { headers: getHeaders() }).then(handleResponse),
  updateCamp: (id, data) => fetch(`${API_URL}/camps/${id}`, {
    method: 'PUT', headers: getHeaders(), body: JSON.stringify(data)
  }).then(handleResponse),
  getLeaderboard: () => fetch(`${API_URL}/leaderboard`, { headers: getHeaders() }).then(handleResponse),
};

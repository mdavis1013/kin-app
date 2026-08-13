// Central place for every backend call. Swap API_BASE_URL when you deploy
// the backend somewhere other than your own machine (e.g. Railway).
//
// Note: on a physical phone or simulator, "localhost" means the PHONE,
// not your computer. Use your computer's local network IP instead,
// e.g. http://192.168.1.23:4000 — find it with `ipconfig` (Windows)
// or `ifconfig` (Mac) while your backend is running.
import AsyncStorage from '@react-native-async-storage/async-storage';

export const API_BASE_URL = 'http://10.185.1.145:4000';

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };

  if (auth) {
    const token = await AsyncStorage.getItem('kin_token');
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  signup: (payload) => request('/auth/signup', { method: 'POST', body: payload }),
  verify: (payload) => request('/auth/verify', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  setLocation: (payload) => request('/users/me/location', { method: 'PATCH', body: payload, auth: true }),
  discover: () => request('/discover', { auth: true }),
  createConnection: (targetUserId) =>
    request('/connections', { method: 'POST', body: { targetUserId }, auth: true }),
  getConnections: () => request('/connections', { auth: true }),
  getMessages: (connectionId) => request(`/messages/${connectionId}`, { auth: true }),
  sendMessage: (connectionId, body) =>
    request('/messages', { method: 'POST', body: { connectionId, body }, auth: true }),
  report: (reportedUserId, reason) =>
    request('/safety/report', { method: 'POST', body: { reportedUserId, reason }, auth: true }),
  block: (blockedUserId) =>
    request('/safety/block', { method: 'POST', body: { blockedUserId }, auth: true }),
};

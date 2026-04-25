const API_URL = '/api';

const getToken = () => localStorage.getItem('token');

const headers = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${getToken()}`
});

export const api = {
  register: async (phone, password) => {
    const res = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  login: async (phone, password) => {
    const res = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  getCars: async () => {
    const res = await fetch(`${API_URL}/cars`);
    return res.json();
  },

  getDeposits: async () => {
    const res = await fetch(`${API_URL}/deposits`, { headers: headers() });
    return res.json();
  },

  createDeposit: async (carId, amount) => {
    const res = await fetch(`${API_URL}/deposits`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ carId, amount })
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error);
    }
    return res.json();
  },

  approveDeposit: async (id) => {
    const res = await fetch(`${API_URL}/deposits/${id}/approve`, {
      method: 'PUT',
      headers: headers()
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error);
    }
    return res.json();
  },

  getBonuses: async () => {
    const res = await fetch(`${API_URL}/bonuses`, { headers: headers() });
    return res.json();
  },

  getUsers: async () => {
    const res = await fetch(`${API_URL}/users`, { headers: headers() });
    return res.json();
  },

  getStats: async () => {
    const res = await fetch(`${API_URL}/stats`, { headers: headers() });
    return res.json();
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};

export const setAuth = (token, user) => {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
};

export const getAuth = () => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  return { token, user };
};
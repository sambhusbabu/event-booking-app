import AsyncStorage from '@react-native-async-storage/async-storage';
import { get } from 'react-native/Libraries/TurboModule/TurboModuleRegistry';

const API_BASE = 'http://192.168.0.5:8001'; // Update with your server IP and port

export async function setToken(token: string | null) {
  if (token) await AsyncStorage.setItem('token', token);
  else await AsyncStorage.removeItem('token');
}

export async function getToken() {
  return AsyncStorage.getItem('token');
}

async function request(path: string, options: any = {}) {
  const token = await getToken();
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(API_BASE + path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw data;
  return data;
}

export const api = {
  register: (email: string, password: string, name: string) => request('/auth/register', { method: 'POST', body: JSON.stringify({ email, password, name }) }),
  login: (email: string, password: string) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  getEvents: (query: any = {}) => {
    const qs = new URLSearchParams(query).toString();
    return request('/events' + (qs ? `?${qs}` : ''));
  },
  getEvent: (id: string) => request(`/events/${id}`),
  bookEvent: (id: string) => request(`/events/${id}/book`, { method: 'POST' }),
  myBookings: () => request('/my-bookings'),
  getProfile: () => request('/profile'),
};

import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth API
export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data: any) => api.put('/auth/profile', data),
  updateLocation: (location: { lat: number; lng: number }) =>
    api.put('/auth/location', location)
};

// Incident API
export const incidentAPI = {
  createSOS: (data: any) => api.post('/incidents/sos', data),
  createIncident: (data: any) => api.post('/incidents', data),
  getMyIncidents: (params?: any) => api.get('/incidents/my', { params }),
  getIncidents: (params?: any) => api.get('/incidents', { params }),
  getNearbyIncidents: (params: any) => api.get('/incidents/nearby', { params }),
  updateIncident: (id: string, data: any) => api.put(`/incidents/${id}`, data),
  deleteIncident: (id: string) => api.delete(`/incidents/${id}`)
};

// Trusted Contact API
export const contactAPI = {
  getTrustedContacts: () => api.get('/trusted-contacts'),
  addTrustedContact: (data: any) => api.post('/trusted-contacts', data),
  updateTrustedContact: (id: string, data: any) =>
    api.put(`/trusted-contacts/${id}`, data),
  deleteTrustedContact: (id: string) => api.delete(`/trusted-contacts/${id}`)
};

// AI API
export const aiAPI = {
  predictDanger: (data: { lat: number; lng: number; timeOfDay?: string; dayOfWeek?: string }) =>
    api.post('/ai/predict-danger', data),
  analyzeRoute: (waypoints: Array<{ lat: number; lng: number }>) =>
    api.post('/ai/analyze-route', { waypoints }),
  getHotspots: (params: { lat: number; lng: number; radius?: number }) =>
    api.get('/ai/hotspots', { params }),
  detectPatterns: (params?: { timeRange?: number }) =>
    api.get('/ai/patterns', { params }),
  getPredictionHistory: (params?: { type?: string; days?: number }) =>
    api.get('/ai/history', { params })
};

// Notification API
export const notificationAPI = {
  getNotifications: (params?: { page?: number; limit?: number; unreadOnly?: boolean }) =>
    api.get('/notifications', { params }),
  markAsRead: (id: string) => api.put(`/notifications/${id}/read`),
  getUnreadCount: () => api.get('/notifications/unread-count')
};

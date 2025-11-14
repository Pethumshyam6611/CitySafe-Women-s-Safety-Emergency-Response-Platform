export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'user' | 'admin';
  profileImage?: string;
  homeAddress?: Address;
  workAddress?: Address;
  trustedContacts: string[];
  emergencyPreferences: EmergencyPreferences;
  lastLocation?: Location;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  coordinates: Location;
}

export interface Location {
  lat: number;
  lng: number;
}

export interface EmergencyPreferences {
  notifyPolice: boolean;
  notifyContacts: boolean;
  shareLiveLocation: boolean;
  autoRecordAudio: boolean;
  autoRecordVideo: boolean;
}

export interface TrustedContact {
  _id: string;
  userId: string;
  name: string;
  phone: string;
  email?: string;
  relationship: string;
  priority: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Incident {
  _id: string;
  userId: string | User;
  type: 'sos' | 'harassment' | 'theft' | 'assault' | 'suspicious_activity' | 'other';
  description?: string;
  location: Location;
  address?: string;
  status: 'active' | 'resolved' | 'false_alarm' | 'investigating';
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  resolvedAt?: string;
  resolvedBy?: string;
  evidence?: Evidence[];
  notifiedContacts: string[];
  notifiedAuthorities: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Evidence {
  type: 'image' | 'video' | 'audio';
  url: string;
  timestamp: string;
}

export interface AIPrediction {
  _id: string;
  type: 'danger_zone' | 'risk_score' | 'incident_pattern' | 'route_safety';
  location?: Location;
  radius?: number;
  value: number;
  confidence: number;
  factors?: string[];
  description?: string;
  validUntil?: string;
  generatedAt: string;
}

export interface Notification {
  _id: string;
  userId: string;
  type: 'sos_alert' | 'danger_zone' | 'incident_nearby' | 'system' | 'admin';
  title: string;
  message: string;
  data?: any;
  priority: 'low' | 'medium' | 'high' | 'critical';
  read: boolean;
  readAt?: string;
  actionUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

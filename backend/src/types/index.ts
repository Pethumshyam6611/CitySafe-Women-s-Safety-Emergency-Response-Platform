import { Request } from 'express';
import { Document } from 'mongoose';

export interface IUser extends Document {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  phone?: string;
  role: 'user' | 'admin';
  profileImage?: string;
  homeAddress?: IAddress;
  workAddress?: IAddress;
  trustedContacts: string[];
  emergencyPreferences: IEmergencyPreferences;
  isActive: boolean;
  lastLocation?: ILocation;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export interface IAddress {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  coordinates: ILocation;
}

export interface ILocation {
  lat: number;
  lng: number;
}

export interface IEmergencyPreferences {
  notifyPolice: boolean;
  notifyContacts: boolean;
  shareLiveLocation: boolean;
  autoRecordAudio: boolean;
  autoRecordVideo: boolean;
}

export interface ITrustedContact extends Document {
  _id: string;
  userId: string;
  name: string;
  phone: string;
  email?: string;
  relationship: string;
  priority: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IIncident extends Document {
  _id: string;
  userId: string;
  type: 'sos' | 'harassment' | 'theft' | 'assault' | 'suspicious_activity' | 'other';
  description?: string;
  location: ILocation;
  address?: string;
  status: 'active' | 'resolved' | 'false_alarm' | 'investigating';
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
  resolvedAt?: Date;
  resolvedBy?: string;
  evidence?: IEvidence[];
  notifiedContacts: string[];
  notifiedAuthorities: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IEvidence {
  type: 'image' | 'video' | 'audio';
  url: string;
  timestamp: Date;
}

export interface ILocationLog extends Document {
  _id: string;
  userId: string;
  location: ILocation;
  accuracy?: number;
  speed?: number;
  heading?: number;
  timestamp: Date;
  incidentId?: string;
  createdAt: Date;
}

export interface IAIPrediction extends Document {
  _id: string;
  type: 'danger_zone' | 'risk_score' | 'incident_pattern' | 'route_safety';
  location?: ILocation;
  radius?: number;
  value: number;
  confidence: number;
  factors?: string[];
  description?: string;
  validUntil?: Date;
  generatedAt: Date;
  createdAt: Date;
}

export interface INotification extends Document {
  _id: string;
  userId: string;
  type: 'sos_alert' | 'danger_zone' | 'incident_nearby' | 'system' | 'admin';
  title: string;
  message: string;
  data?: any;
  priority: 'low' | 'medium' | 'high' | 'critical';
  read: boolean;
  readAt?: Date;
  actionUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
    role: string;
  };
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  errors?: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface PaginationOptions {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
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

export interface GeminiPredictionRequest {
  location: ILocation;
  historicalData?: any[];
  timeOfDay?: string;
  dayOfWeek?: string;
}

export interface GeminiPredictionResponse {
  riskScore: number;
  confidence: number;
  factors: string[];
  recommendations: string[];
}

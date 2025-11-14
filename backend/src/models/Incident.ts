import mongoose, { Schema } from 'mongoose';
import { IIncident, IEvidence } from '../types';

const LocationSchema = new Schema({
  lat: { type: Number, required: true },
  lng: { type: Number, required: true }
}, { _id: false });

const EvidenceSchema = new Schema<IEvidence>({
  type: {
    type: String,
    enum: ['image', 'video', 'audio'],
    required: true
  },
  url: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

const IncidentSchema = new Schema<IIncident>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['sos', 'harassment', 'theft', 'assault', 'suspicious_activity', 'other'],
    required: true,
    default: 'sos'
  },
  description: {
    type: String,
    trim: true
  },
  location: {
    type: LocationSchema,
    required: true
  },
  address: {
    type: String
  },
  status: {
    type: String,
    enum: ['active', 'resolved', 'false_alarm', 'investigating'],
    default: 'active'
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'critical'
  },
  timestamp: {
    type: Date,
    default: Date.now,
    required: true
  },
  resolvedAt: {
    type: Date
  },
  resolvedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  evidence: [EvidenceSchema],
  notifiedContacts: [{
    type: Schema.Types.ObjectId,
    ref: 'TrustedContact'
  }],
  notifiedAuthorities: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Geospatial index for location-based queries
IncidentSchema.index({ location: '2dsphere' });
IncidentSchema.index({ userId: 1, timestamp: -1 });
IncidentSchema.index({ status: 1, timestamp: -1 });

export default mongoose.model<IIncident>('Incident', IncidentSchema);

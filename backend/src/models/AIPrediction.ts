import mongoose, { Schema } from 'mongoose';
import { IAIPrediction } from '../types';

const LocationSchema = new Schema({
  lat: { type: Number, required: true },
  lng: { type: Number, required: true }
}, { _id: false });

const AIPredictionSchema = new Schema<IAIPrediction>({
  type: {
    type: String,
    enum: ['danger_zone', 'risk_score', 'incident_pattern', 'route_safety'],
    required: true
  },
  location: {
    type: LocationSchema
  },
  radius: {
    type: Number,
    default: 500
  },
  value: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  confidence: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  factors: [{
    type: String
  }],
  description: {
    type: String
  },
  validUntil: {
    type: Date
  },
  generatedAt: {
    type: Date,
    default: Date.now,
    required: true
  }
}, {
  timestamps: true
});

// Geospatial index for location-based queries
AIPredictionSchema.index({ location: '2dsphere' });
AIPredictionSchema.index({ type: 1, generatedAt: -1 });
AIPredictionSchema.index({ validUntil: 1 });

// TTL index to automatically delete expired predictions
AIPredictionSchema.index({ validUntil: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model<IAIPrediction>('AIPrediction', AIPredictionSchema);

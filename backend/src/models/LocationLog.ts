import mongoose, { Schema } from 'mongoose';
import { ILocationLog } from '../types';

const LocationSchema = new Schema({
  lat: { type: Number, required: true },
  lng: { type: Number, required: true }
}, { _id: false });

const LocationLogSchema = new Schema<ILocationLog>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  location: {
    type: LocationSchema,
    required: true
  },
  accuracy: {
    type: Number
  },
  speed: {
    type: Number
  },
  heading: {
    type: Number
  },
  timestamp: {
    type: Date,
    default: Date.now,
    required: true
  },
  incidentId: {
    type: Schema.Types.ObjectId,
    ref: 'Incident'
  }
}, {
  timestamps: true
});

// Geospatial index for location-based queries
LocationLogSchema.index({ location: '2dsphere' });
LocationLogSchema.index({ userId: 1, timestamp: -1 });
LocationLogSchema.index({ incidentId: 1 });

// TTL index to automatically delete old location logs after 30 days
LocationLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 2592000 });

export default mongoose.model<ILocationLog>('LocationLog', LocationLogSchema);

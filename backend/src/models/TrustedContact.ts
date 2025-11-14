import mongoose, { Schema } from 'mongoose';
import { ITrustedContact } from '../types';

const TrustedContactSchema = new Schema<ITrustedContact>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Contact name is required'],
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Contact phone is required'],
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  relationship: {
    type: String,
    required: [true, 'Relationship is required'],
    enum: ['family', 'friend', 'partner', 'colleague', 'neighbor', 'other'],
    default: 'other'
  },
  priority: {
    type: Number,
    default: 1,
    min: 1,
    max: 5
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for faster queries
TrustedContactSchema.index({ userId: 1, priority: -1 });

export default mongoose.model<ITrustedContact>('TrustedContact', TrustedContactSchema);

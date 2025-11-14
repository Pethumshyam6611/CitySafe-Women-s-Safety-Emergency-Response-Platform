import mongoose, { Schema } from 'mongoose';
import bcrypt from 'bcryptjs';
import { IUser } from '../types';

const LocationSchema = new Schema({
  lat: { type: Number, required: true },
  lng: { type: Number, required: true }
}, { _id: false });

const AddressSchema = new Schema({
  street: { type: String },
  city: { type: String },
  state: { type: String },
  zipCode: { type: String },
  country: { type: String },
  coordinates: { type: LocationSchema }
}, { _id: false });

const EmergencyPreferencesSchema = new Schema({
  notifyPolice: { type: Boolean, default: true },
  notifyContacts: { type: Boolean, default: true },
  shareLiveLocation: { type: Boolean, default: true },
  autoRecordAudio: { type: Boolean, default: false },
  autoRecordVideo: { type: Boolean, default: false }
}, { _id: false });

const UserSchema = new Schema<IUser>({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  passwordHash: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false
  },
  phone: {
    type: String,
    trim: true
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  profileImage: {
    type: String
  },
  homeAddress: {
    type: AddressSchema
  },
  workAddress: {
    type: AddressSchema
  },
  trustedContacts: [{
    type: Schema.Types.ObjectId,
    ref: 'TrustedContact'
  }],
  emergencyPreferences: {
    type: EmergencyPreferencesSchema,
    default: {}
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLocation: {
    type: LocationSchema
  }
}, {
  timestamps: true
});

// Hash password before saving
UserSchema.pre('save', async function(next) {
  if (!this.isModified('passwordHash')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
    next();
  } catch (error: any) {
    next(error);
  }
});

// Method to compare password
UserSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
  return await bcrypt.compare(candidatePassword, this.passwordHash);
};

// Index for geospatial queries
UserSchema.index({ 'lastLocation.lat': 1, 'lastLocation.lng': 1 });
UserSchema.index({ email: 1 });

export default mongoose.model<IUser>('User', UserSchema);

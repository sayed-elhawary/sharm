import mongoose from 'mongoose';

const tripSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['safari', 'hotel', 'sea', 'transfer'],
    required: true
  },
  title: {
    ar: { type: String, required: true },
    en: String,
    it: String,
    he: String
  },
  description: {
    ar: { type: String, required: true },
    en: String,
    it: String,
    he: String
  },
  price: {
    go: { type: Number, required: true },
    back: { type: Number, required: true },
    round: { type: Number, required: true }
  },
  images: [String], // URLs للصور
  videos: [String], // URLs للفيديوهات
  mediaType: {
    type: String,
    enum: ['image', 'video', 'mixed'],
    default: 'image'
  },
  durationHours: Number,
  location: String,
  
  // للحجز والمواصلات
  pickupLocations: [{
    name: {
      ar: String,
      en: String,
      it: String,
      he: String
    },
    address: String,
    price: Number
  }],
  dropoffLocations: [{
    name: {
      ar: String,
      en: String,
      it: String,
      he: String
    },
    address: String,
    price: Number
  }],
  
  includes: {
    ar: String,
    en: String,
    it: String,
    he: String
  },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Trip', tripSchema);

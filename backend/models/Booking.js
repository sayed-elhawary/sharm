import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  tripId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true },
  userName: { type: String, required: true },
  email: String,
  phone: { type: String, required: true },
  tripType: { type: String, enum: ['go', 'back', 'round'], required: true },
  date: { type: Date, required: true },
  passengers: { type: Number, default: 1 },
  totalPrice: { type: Number, required: true },
  
  // For transfers
  pickupLocation: {
    name: String,
    address: String,
    price: Number
  },
  dropoffLocation: {
    name: String,
    address: String,
    price: Number
  },
  transferTime: String,
  returnTransferTime: String,
  
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Booking', bookingSchema);

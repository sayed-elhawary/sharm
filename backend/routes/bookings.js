import express from 'express';
import Booking from '../models/Booking.js';
import Trip from '../models/Trip.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { tripId, userName, email, phone, tripType, date, passengers, totalPrice } = req.body;
    
    const booking = new Booking({
      tripId, userName, email, phone, tripType, date, passengers, totalPrice
    });
    
    await booking.save();
    res.status(201).json(booking);
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ message: error.message });
  }
});

router.get('/check', async (req, res) => {
  try {
    const { phone } = req.query;
    if (!phone) {
      return res.status(400).json({ message: 'Phone number is required' });
    }
    
    const bookings = await Booking.find({ phone }).populate('tripId').sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;

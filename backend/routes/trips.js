import express from 'express';
import Trip from '../models/Trip.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { lang = 'ar', type } = req.query;
    const query = { isActive: true };
    if (type) query.type = type;
    
    const trips = await Trip.find(query).sort({ createdAt: -1 });
    
    const localizedTrips = trips.map(trip => ({
      _id: trip._id,
      type: trip.type,
      title: trip.title[lang] || trip.title.ar,
      description: trip.description[lang] || trip.description.ar,
      price: trip.price,
      images: trip.images,
      durationHours: trip.durationHours,
      location: trip.location,
      includes: trip.includes?.[lang] || trip.includes?.ar
    }));
    
    res.json(localizedTrips);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { lang = 'ar' } = req.query;
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    
    res.json({
      _id: trip._id,
      type: trip.type,
      title: trip.title[lang] || trip.title.ar,
      description: trip.description[lang] || trip.description.ar,
      price: trip.price,
      images: trip.images,
      durationHours: trip.durationHours,
      location: trip.location,
      includes: trip.includes?.[lang] || trip.includes?.ar
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

import express from 'express';
import jwt from 'jsonwebtoken';
import Trip from '../models/Trip.js';
import Booking from '../models/Booking.js';
import { adminAuth } from '../middleware/auth.js';
import translate from '@vitalets/google-translate-api';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Configure multer for local storage (بدون Cloudinary)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let folder = path.join(__dirname, '../uploads');
    
    // Organize files by type
    if (file.mimetype.startsWith('image/')) {
      folder = path.join(folder, 'images');
    } else if (file.mimetype.startsWith('video/')) {
      folder = path.join(folder, 'videos');
    } else {
      folder = path.join(folder, 'others');
    }
    
    // Create folder if doesn't exist
    if (!fs.existsSync(folder)) {
      fs.mkdirSync(folder, { recursive: true });
    }
    
    cb(null, folder);
  },
  filename: function (req, file, cb) {
    // Generate unique filename with timestamp and random number
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'file-' + uniqueSuffix + ext);
  }
});

// File filter for images and videos
const fileFilter = (req, file, cb) => {
  const allowedImageTypes = /jpeg|jpg|png|gif|webp|svg/;
  const allowedVideoTypes = /mp4|mov|avi|mkv|webm|ogg/;
  
  const extname = allowedImageTypes.test(path.extname(file.originalname).toLowerCase()) ||
                  allowedVideoTypes.test(path.extname(file.originalname).toLowerCase());
  
  const mimetype = file.mimetype.startsWith('image/') || 
                   file.mimetype.startsWith('video/');
  
  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Only images and videos are allowed!'));
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB max file size
  },
  fileFilter: fileFilter
});

// Admin Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
    const token = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: '7d' });
    return res.json({ token, message: 'Login successful' });
  }
  res.status(401).json({ message: 'Invalid credentials' });
});

// Upload images/videos (Local storage)
router.post('/upload', adminAuth, upload.array('files', 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No files uploaded' });
    }
    
    const uploadedFiles = req.files.map(file => {
      // Generate URL for the uploaded file
      const relativePath = file.path.split('uploads/')[1];
      const fileUrl = `http://localhost:${process.env.PORT || 5000}/uploads/${relativePath}`;
      
      return {
        url: fileUrl,
        type: file.mimetype.startsWith('image/') ? 'image' : 'video',
        filename: file.filename,
        originalName: file.originalname,
        size: file.size,
        mimetype: file.mimetype,
        path: relativePath
      };
    });
    
    res.json({ 
      files: uploadedFiles,
      message: `${uploadedFiles.length} file(s) uploaded successfully` 
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Delete uploaded file
router.delete('/upload/:filename', adminAuth, async (req, res) => {
  try {
    const { filename } = req.params;
    const filepaths = [
      path.join(__dirname, '../uploads/images', filename),
      path.join(__dirname, '../uploads/videos', filename),
      path.join(__dirname, '../uploads', filename)
    ];
    
    let deleted = false;
    for (const filepath of filepaths) {
      if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
        deleted = true;
        break;
      }
    }
    
    if (deleted) {
      res.json({ message: 'File deleted successfully' });
    } else {
      res.status(404).json({ message: 'File not found' });
    }
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Auto translate function - فقط للنصوص الأساسية
async function autoTranslateTrip(tripData) {
  const languages = ['en', 'it', 'he'];
  
  // ترجمة العنوان
  if (tripData.title && tripData.title.ar && tripData.title.ar.trim()) {
    for (let lang of languages) {
      if (!tripData.title[lang] || tripData.title[lang] === '') {
        try {
          const translatedTitle = await translate(tripData.title.ar, { to: lang });
          tripData.title[lang] = translatedTitle.text;
          // تأخير بسيط لتجنب حظر API
          await new Promise(resolve => setTimeout(resolve, 100));
        } catch (error) {
          console.error(`Translation error for title ${lang}:`, error.message);
          tripData.title[lang] = tripData.title.ar;
        }
      }
    }
  }
  
  // ترجمة الوصف
  if (tripData.description && tripData.description.ar && tripData.description.ar.trim()) {
    for (let lang of languages) {
      if (!tripData.description[lang] || tripData.description[lang] === '') {
        try {
          const translatedDesc = await translate(tripData.description.ar, { to: lang });
          tripData.description[lang] = translatedDesc.text;
          await new Promise(resolve => setTimeout(resolve, 100));
        } catch (error) {
          console.error(`Translation error for description ${lang}:`, error.message);
          tripData.description[lang] = tripData.description.ar;
        }
      }
    }
  }
  
  // ترجمة الخدمات المشمولة
  if (tripData.includes && tripData.includes.ar && tripData.includes.ar.trim()) {
    for (let lang of languages) {
      if (!tripData.includes[lang] || tripData.includes[lang] === '') {
        try {
          const translatedIncludes = await translate(tripData.includes.ar, { to: lang });
          tripData.includes[lang] = translatedIncludes.text;
          await new Promise(resolve => setTimeout(resolve, 100));
        } catch (error) {
          console.error(`Translation error for includes ${lang}:`, error.message);
          tripData.includes[lang] = tripData.includes.ar;
        }
      }
    }
  }
  
  return tripData;
}

// Create Trip (with auto translation)
router.post('/trips', adminAuth, async (req, res) => {
  try {
    let tripData = req.body;
    
    console.log('Received trip data:', JSON.stringify(tripData, null, 2));
    
    // التحقق من الحقول المطلوبة
    if (!tripData.title || !tripData.title.ar) {
      return res.status(400).json({ message: 'Arabic title is required' });
    }
    if (!tripData.description || !tripData.description.ar) {
      return res.status(400).json({ message: 'Arabic description is required' });
    }
    if (!tripData.price || typeof tripData.price.go === 'undefined') {
      return res.status(400).json({ message: 'Price is required' });
    }
    
    // تنظيف البيانات
    const cleanData = {
      type: tripData.type || 'safari',
      title: {
        ar: tripData.title.ar,
        en: tripData.title.en || '',
        it: tripData.title.it || '',
        he: tripData.title.he || ''
      },
      description: {
        ar: tripData.description.ar,
        en: tripData.description.en || '',
        it: tripData.description.it || '',
        he: tripData.description.he || ''
      },
      price: {
        go: Number(tripData.price.go) || 0,
        back: Number(tripData.price.back) || 0,
        round: Number(tripData.price.round) || 0
      },
      durationHours: Number(tripData.durationHours) || 0,
      location: tripData.location || '',
      includes: {
        ar: tripData.includes?.ar || '',
        en: tripData.includes?.en || '',
        it: tripData.includes?.it || '',
        he: tripData.includes?.he || ''
      },
      images: Array.isArray(tripData.images) ? tripData.images : [],
      videos: Array.isArray(tripData.videos) ? tripData.videos : [],
      isActive: tripData.isActive !== undefined ? tripData.isActive : true
    };
    
    // إضافة مواقع الانطلاق والوصول فقط إذا كانت موجودة وللنوع transfer
    if (tripData.type === 'transfer') {
      if (Array.isArray(tripData.pickupLocations) && tripData.pickupLocations.length > 0) {
        cleanData.pickupLocations = tripData.pickupLocations.map(loc => ({
          name: {
            ar: loc.name?.ar || '',
            en: loc.name?.en || '',
            it: loc.name?.it || '',
            he: loc.name?.he || ''
          },
          address: loc.address || '',
          price: Number(loc.price) || 0
        }));
      }
      
      if (Array.isArray(tripData.dropoffLocations) && tripData.dropoffLocations.length > 0) {
        cleanData.dropoffLocations = tripData.dropoffLocations.map(loc => ({
          name: {
            ar: loc.name?.ar || '',
            en: loc.name?.en || '',
            it: loc.name?.it || '',
            he: loc.name?.he || ''
          },
          address: loc.address || '',
          price: Number(loc.price) || 0
        }));
      }
    }
    
    // ترجمة المحتوى
    const translatedData = await autoTranslateTrip(cleanData);
    
    // حفظ في قاعدة البيانات
    const trip = new Trip(translatedData);
    await trip.save();
    
    console.log('Trip saved successfully:', trip._id);
    res.status(201).json(trip);
  } catch (error) {
    console.error('Create trip error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get all trips (admin view)
router.get('/trips', adminAuth, async (req, res) => {
  try {
    const trips = await Trip.find().sort({ createdAt: -1 });
    res.json(trips);
  } catch (error) {
    console.error('Get trips error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get single trip (admin view)
router.get('/trips/:id', adminAuth, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }
    res.json(trip);
  } catch (error) {
    console.error('Get trip error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Update Trip
router.put('/trips/:id', adminAuth, async (req, res) => {
  try {
    let tripData = req.body;
    
    // تنظيف البيانات
    const cleanData = {
      type: tripData.type,
      title: {
        ar: tripData.title?.ar || '',
        en: tripData.title?.en || '',
        it: tripData.title?.it || '',
        he: tripData.title?.he || ''
      },
      description: {
        ar: tripData.description?.ar || '',
        en: tripData.description?.en || '',
        it: tripData.description?.it || '',
        he: tripData.description?.he || ''
      },
      price: {
        go: Number(tripData.price?.go) || 0,
        back: Number(tripData.price?.back) || 0,
        round: Number(tripData.price?.round) || 0
      },
      durationHours: Number(tripData.durationHours) || 0,
      location: tripData.location || '',
      includes: {
        ar: tripData.includes?.ar || '',
        en: tripData.includes?.en || '',
        it: tripData.includes?.it || '',
        he: tripData.includes?.he || ''
      },
      images: Array.isArray(tripData.images) ? tripData.images : [],
      videos: Array.isArray(tripData.videos) ? tripData.videos : [],
      isActive: tripData.isActive !== undefined ? tripData.isActive : true
    };
    
    // إضافة مواقع الانطلاق والوصول فقط إذا كانت موجودة
    if (Array.isArray(tripData.pickupLocations)) {
      cleanData.pickupLocations = tripData.pickupLocations;
    }
    if (Array.isArray(tripData.dropoffLocations)) {
      cleanData.dropoffLocations = tripData.dropoffLocations;
    }
    
    // ترجمة فقط إذا تغير المحتوى العربي
    if (cleanData.title.ar && cleanData.description.ar) {
      const translatedData = await autoTranslateTrip(cleanData);
      Object.assign(cleanData, translatedData);
    }
    
    const trip = await Trip.findByIdAndUpdate(req.params.id, cleanData, { new: true, runValidators: true });
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }
    res.json(trip);
  } catch (error) {
    console.error('Update trip error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Delete Trip
router.delete('/trips/:id', adminAuth, async (req, res) => {
  try {
    const trip = await Trip.findByIdAndDelete(req.params.id);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }
    res.json({ message: 'Trip deleted successfully' });
  } catch (error) {
    console.error('Delete trip error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Toggle trip active status
router.patch('/trips/:id/toggle', adminAuth, async (req, res) => {
  try {
    const { isActive } = req.body;
    const trip = await Trip.findByIdAndUpdate(
      req.params.id, 
      { isActive: isActive !== undefined ? isActive : false }, 
      { new: true }
    );
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }
    res.json(trip);
  } catch (error) {
    console.error('Toggle trip error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get all bookings (admin)
router.get('/bookings', adminAuth, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('tripId', 'title type price')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get single booking (admin)
router.get('/bookings/:id', adminAuth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('tripId', 'title type price');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    res.json(booking);
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Update booking status
router.put('/bookings/:id', adminAuth, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    const booking = await Booking.findByIdAndUpdate(
      req.params.id, 
      { status }, 
      { new: true }
    ).populate('tripId', 'title');
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    res.json(booking);
  } catch (error) {
    console.error('Update booking error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Delete booking (admin)
router.delete('/bookings/:id', adminAuth, async (req, res) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    res.json({ message: 'Booking deleted successfully' });
  } catch (error) {
    console.error('Delete booking error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get dashboard statistics (admin)
router.get('/stats', adminAuth, async (req, res) => {
  try {
    const totalTrips = await Trip.countDocuments();
    const activeTrips = await Trip.countDocuments({ isActive: true });
    const totalBookings = await Booking.countDocuments();
    const pendingBookings = await Booking.countDocuments({ status: 'pending' });
    const confirmedBookings = await Booking.countDocuments({ status: 'confirmed' });
    const cancelledBookings = await Booking.countDocuments({ status: 'cancelled' });
    
    // Calculate total revenue from confirmed bookings
    const revenueResult = await Booking.aggregate([
      { $match: { status: 'confirmed' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);
    const totalRevenue = revenueResult[0]?.total || 0;
    
    res.json({
      totalTrips,
      activeTrips,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      cancelledBookings,
      totalRevenue
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;

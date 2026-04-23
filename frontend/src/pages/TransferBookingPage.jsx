import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { MapPin, Clock, Users, Phone, Calendar } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const TransferBookingPage = () => {
  const { id } = useParams();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingData, setBookingData] = useState({
    userName: '',
    phone: '',
    email: '',
    date: '',
    passengers: 1,
    pickupLocation: '',
    dropoffLocation: '',
    transferTime: '',
    returnTransferTime: ''
  });
  const [totalPrice, setTotalPrice] = useState(0);

  useEffect(() => {
    fetchTrip();
  }, [id]);

  const fetchTrip = async () => {
    try {
      const response = await axios.get(`${API_URL}/trips/${id}?lang=ar`);
      setTrip(response.data);
    } catch (error) {
      toast.error('Error loading trip');
    } finally {
      setLoading(false);
    }
  };

  const calculatePrice = () => {
    if (!trip) return 0;
    let price = 0;
    if (bookingData.pickupLocation && trip.pickupLocations) {
      const pickup = trip.pickupLocations.find(l => l.name.ar === bookingData.pickupLocation);
      if (pickup) price += pickup.price;
    }
    if (bookingData.dropoffLocation && trip.dropoffLocations) {
      const dropoff = trip.dropoffLocations.find(l => l.name.ar === bookingData.dropoffLocation);
      if (dropoff) price += dropoff.price;
    }
    return price * bookingData.passengers;
  };

  useEffect(() => {
    setTotalPrice(calculatePrice());
  }, [bookingData.pickupLocation, bookingData.dropoffLocation, bookingData.passengers, trip]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/bookings`, {
        tripId: id,
        ...bookingData,
        totalPrice,
        tripType: 'transfer'
      });
      toast.success('تم حجز المواصلات بنجاح');
    } catch (error) {
      toast.error('فشل الحجز');
    }
  };

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  return (
    <div className="container mx-auto px-4 py-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        <h1 className="text-3xl font-bold mb-6 text-center">حجز مواصلات</h1>
        
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">تفاصيل الرحلة</h2>
          <p className="text-gray-600">{trip?.title}</p>
          {trip?.description && <p className="text-gray-500 mt-2">{trip.description}</p>}
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
          <div>
            <label className="block mb-2">الاسم الكامل *</label>
            <input
              type="text"
              required
              value={bookingData.userName}
              onChange={(e) => setBookingData({ ...bookingData, userName: e.target.value })}
              className="w-full p-3 border rounded-lg"
            />
          </div>

          <div>
            <label className="block mb-2">رقم الهاتف *</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="tel"
                required
                value={bookingData.phone}
                onChange={(e) => setBookingData({ ...bookingData, phone: e.target.value })}
                className="w-full pl-10 p-3 border rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block mb-2">تاريخ الرحلة *</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="date"
                required
                value={bookingData.date}
                onChange={(e) => setBookingData({ ...bookingData, date: e.target.value })}
                className="w-full pl-10 p-3 border rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block mb-2">نقطة الانطلاق *</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <select
                required
                value={bookingData.pickupLocation}
                onChange={(e) => setBookingData({ ...bookingData, pickupLocation: e.target.value })}
                className="w-full pl-10 p-3 border rounded-lg"
              >
                <option value="">اختر نقطة الانطلاق</option>
                {trip?.pickupLocations?.map((loc, idx) => (
                  <option key={idx} value={loc.name.ar}>
                    {loc.name.ar} - {loc.price} ج.م
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block mb-2">نقطة الوصول *</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <select
                required
                value={bookingData.dropoffLocation}
                onChange={(e) => setBookingData({ ...bookingData, dropoffLocation: e.target.value })}
                className="w-full pl-10 p-3 border rounded-lg"
              >
                <option value="">اختر نقطة الوصول</option>
                {trip?.dropoffLocations?.map((loc, idx) => (
                  <option key={idx} value={loc.name.ar}>
                    {loc.name.ar} - {loc.price} ج.م
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block mb-2">وقت الانطلاق</label>
            <input
              type="time"
              value={bookingData.transferTime}
              onChange={(e) => setBookingData({ ...bookingData, transferTime: e.target.value })}
              className="w-full p-3 border rounded-lg"
            />
          </div>

          <div>
            <label className="block mb-2">عدد الركاب *</label>
            <div className="relative">
              <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="number"
                min="1"
                required
                value={bookingData.passengers}
                onChange={(e) => setBookingData({ ...bookingData, passengers: parseInt(e.target.value) })}
                className="w-full pl-10 p-3 border rounded-lg"
              />
            </div>
          </div>

          <div className="border-t pt-4">
            <div className="flex justify-between items-center text-lg font-semibold">
              <span>الإجمالي:</span>
              <span className="text-primary text-2xl">{totalPrice} ج.م</span>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary/90 transition"
          >
            تأكيد الحجز
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default TransferBookingPage;

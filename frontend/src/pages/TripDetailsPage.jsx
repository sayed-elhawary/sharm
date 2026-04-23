import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Calendar, Users, Phone, Mail, ArrowRight, Clock, MapPin, DollarSign } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const TripDetailsPage = () => {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingData, setBookingData] = useState({
    userName: '',
    phone: '',
    email: '',
    date: '',
    passengers: 1,
    tripType: 'round'
  });
  const [totalPrice, setTotalPrice] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (id) {
      fetchTrip();
    }
  }, [id, i18n.language]);

  useEffect(() => {
    if (trip) {
      const price = bookingData.tripType === 'go' ? trip.price?.go :
                    bookingData.tripType === 'back' ? trip.price?.back :
                    trip.price?.round;
      setTotalPrice((price || 0) * bookingData.passengers);
    }
  }, [bookingData.tripType, bookingData.passengers, trip]);

  const fetchTrip = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/trips/${id}?lang=${i18n.language}`);
      setTrip(response.data);
    } catch (error) {
      console.error('Error fetching trip:', error);
      toast.error(t('booking.errorLoading'));
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    
    if (!bookingData.userName.trim()) {
      toast.error(t('booking.nameRequired'));
      return;
    }
    if (!bookingData.phone.trim()) {
      toast.error(t('booking.phoneRequired'));
      return;
    }
    if (!bookingData.date) {
      toast.error(t('booking.dateRequired'));
      return;
    }
    
    setSubmitting(true);
    try {
      const bookingPayload = {
        tripId: id,
        userName: bookingData.userName,
        phone: bookingData.phone,
        email: bookingData.email || '',
        tripType: bookingData.tripType,
        date: bookingData.date,
        passengers: bookingData.passengers,
        totalPrice: totalPrice
      };
      
      await axios.post(`${API_URL}/bookings`, bookingPayload);
      toast.success(t('booking.success'));
      
      setBookingData({
        userName: '',
        phone: '',
        email: '',
        date: '',
        passengers: 1,
        tripType: 'round'
      });
      
      setTimeout(() => {
        navigate('/bookings');
      }, 2000);
      
    } catch (error) {
      console.error('Booking error:', error);
      toast.error(t('booking.error') + (error.response?.data?.message || error.message));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-600">{t('booking.notFound')}</h2>
          <button onClick={() => navigate('/')} className="mt-4 bg-primary text-white px-6 py-2 rounded-lg">
            {t('nav.home')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-24">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Trip Details */}
        <motion.div
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden sticky top-24">
            <div className="relative h-96 overflow-hidden">
              {trip.images && trip.images[0] ? (
                <img
                  src={trip.images[0]}
                  alt={trip.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center">
                  <span className="text-gray-500 text-lg">{t('booking.noImage')}</span>
                </div>
              )}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6">
                <h1 className="text-3xl font-bold text-white mb-2">{trip.title}</h1>
                <div className="flex gap-4 text-white text-sm">
                  {trip.durationHours && (
                    <span className="flex items-center gap-1">
                      <Clock size={16} /> {trip.durationHours} {t('booking.hours')}
                    </span>
                  )}
                  {trip.location && (
                    <span className="flex items-center gap-1">
                      <MapPin size={16} /> {trip.location}
                    </span>
                  )}
                </div>
              </div>
            </div>
            
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-3">{t('booking.description')}</h2>
              <p className="text-gray-600 leading-relaxed">{trip.description}</p>
              
              {trip.includes && (
                <>
                  <h3 className="text-lg font-semibold mt-6 mb-3">{t('booking.includes')}</h3>
                  <p className="text-gray-600">{trip.includes}</p>
                </>
              )}
              
              <div className="mt-6 bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold mb-3">{t('booking.prices')}</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>{t('booking.goOnly')}:</span>
                    <span className="font-semibold text-primary">{trip.price?.go || 0} {t('booking.currency')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t('booking.backOnly')}:</span>
                    <span className="font-semibold text-primary">{trip.price?.back || 0} {t('booking.currency')}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2 mt-2">
                    <span className="font-bold">{t('booking.roundTrip')}:</span>
                    <span className="font-bold text-primary text-lg">{trip.price?.round || 0} {t('booking.currency')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Booking Form */}
        <motion.div
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
            <h2 className="text-2xl font-bold mb-6 text-center">{t('booking.bookNowTitle')}</h2>
            
            <form onSubmit={handleBooking} className="space-y-5">
              <div>
                <label className="block mb-2 font-medium">{t('booking.fullName')} *</label>
                <input
                  type="text"
                  value={bookingData.userName}
                  onChange={(e) => setBookingData({ ...bookingData, userName: e.target.value })}
                  className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition"
                  placeholder={t('booking.enterName')}
                  required
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">{t('booking.phoneNumber')} *</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="tel"
                    value={bookingData.phone}
                    onChange={(e) => setBookingData({ ...bookingData, phone: e.target.value })}
                    className="w-full pl-10 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder={t('booking.phonePlaceholder')}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block mb-2 font-medium">{t('booking.email')}</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="email"
                    value={bookingData.email}
                    onChange={(e) => setBookingData({ ...bookingData, email: e.target.value })}
                    className="w-full pl-10 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="example@email.com"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-2 font-medium">{t('booking.tripDate')} *</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="date"
                    value={bookingData.date}
                    onChange={(e) => setBookingData({ ...bookingData, date: e.target.value })}
                    className="w-full pl-10 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block mb-2 font-medium">{t('booking.passengers')} *</label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={bookingData.passengers}
                    onChange={(e) => setBookingData({ ...bookingData, passengers: parseInt(e.target.value) || 1 })}
                    className="w-full pl-10 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block mb-2 font-medium">{t('booking.tripTypeSelect')} *</label>
                <select
                  value={bookingData.tripType}
                  onChange={(e) => setBookingData({ ...bookingData, tripType: e.target.value })}
                  className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="go">{t('booking.goOnly')} - {trip.price?.go || 0} {t('booking.currency')}</option>
                  <option value="back">{t('booking.backOnly')} - {trip.price?.back || 0} {t('booking.currency')}</option>
                  <option value="round">{t('booking.roundTrip')} - {trip.price?.round || 0} {t('booking.currency')}</option>
                </select>
              </div>

              <div className="border-t pt-4 mt-4">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-lg font-semibold">{t('booking.total')}:</span>
                  <span className="text-3xl font-bold text-primary">{totalPrice} {t('booking.currency')}</span>
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-primary text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-primary/90 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                      {t('booking.processing')}
                    </>
                  ) : (
                    <>
                      {t('booking.confirm')} <ArrowRight size={20} />
                    </>
                  )}
                </motion.button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default TripDetailsPage;

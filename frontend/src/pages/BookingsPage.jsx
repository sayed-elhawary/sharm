import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Search, Phone, Calendar, MapPin } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const BookingsPage = () => {
  const [phone, setPhone] = useState('');
  const [bookings, setBookings] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const searchBookings = async () => {
    if (!phone) {
      toast.error('الرجاء إدخال رقم الهاتف');
      return;
    }
    
    setLoading(true);
    try {
      console.log('Searching with phone:', phone);
      console.log('API URL:', `${API_URL}/bookings/check?phone=${phone}`);
      
      const response = await axios.get(`${API_URL}/bookings/check?phone=${phone}`);
      console.log('Response data:', response.data);
      
      setBookings(response.data);
      setSearched(true);
      
      if (response.data.length === 0) {
        toast('لا توجد حجوزات لهذا الرقم');
      } else {
        toast.success(`تم العثور على ${response.data.length} حجز`);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('خطأ في جلب الحجوزات: ' + (error.response?.data?.message || error.message));
      setBookings([]);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-24 min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-dark mb-4">حجوزاتي</h1>
          <p className="text-gray-600">أدخل رقم هاتفك لعرض حجوزاتك</p>
        </motion.div>

        {/* Search Section */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-2xl shadow-lg p-6 mb-8"
        >
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="أدخل رقم الهاتف (مثال: 01234567890)"
                className="w-full pl-10 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                onKeyPress={(e) => e.key === 'Enter' && searchBookings()}
              />
            </div>
            <button
              onClick={searchBookings}
              disabled={loading}
              className="bg-primary text-white px-6 py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-primary/90 transition disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  جاري البحث...
                </>
              ) : (
                <>
                  <Search size={20} /> بحث
                </>
              )}
            </button>
          </div>
        </motion.div>

        {/* Results */}
        {searched && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            {bookings.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl shadow">
                <div className="text-gray-400 mb-3">
                  <Search size={48} className="mx-auto" />
                </div>
                <p className="text-gray-500 text-lg">لا توجد حجوزات لهذا الرقم</p>
                <p className="text-gray-400 text-sm mt-2">تأكد من رقم الهاتف وحاول مرة أخرى</p>
              </div>
            ) : (
              <>
                <div className="text-center mb-4">
                  <p className="text-gray-600">تم العثور على {bookings.length} حجز</p>
                </div>
                {bookings.map((booking, index) => (
                  <motion.div
                    key={booking._id}
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition"
                  >
                    <div className="flex flex-col md:flex-row justify-between items-start mb-4 gap-3">
                      <div>
                        <h3 className="text-xl font-bold text-dark">{booking.tripId?.title?.ar || 'رحلة'}</h3>
                        <p className="text-gray-500 text-sm mt-1">
                          {booking.tripId?.type === 'safari' ? 'سفاري' :
                           booking.tripId?.type === 'sea' ? 'رحلات بحرية' :
                           booking.tripId?.type === 'hotel' ? 'فنادق' : 'مواصلات'}
                        </p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                        booking.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {booking.status === 'confirmed' ? 'مؤكد' :
                         booking.status === 'cancelled' ? 'ملغي' : 'قيد المراجعة'}
                      </span>
                    </div>

                    <div className="space-y-2 text-gray-600">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} />
                        <span>التاريخ: {new Date(booking.date).toLocaleDateString('ar-EG')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin size={16} />
                        <span>نوع الرحلة: {
                          booking.tripType === 'go' ? 'ذهاب فقط' :
                          booking.tripType === 'back' ? 'عودة فقط' : 
                          booking.tripType === 'round' ? 'ذهاب وعودة' : 'مواصلات'
                        }</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span>👥 عدد الأشخاص: {booking.passengers}</span>
                      </div>
                      {booking.pickupLocation && (
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <MapPin size={14} />
                          <span>من: {booking.pickupLocation.name}</span>
                        </div>
                      )}
                      <div className="border-t pt-3 mt-3">
                        <p className="font-semibold text-primary text-lg">الإجمالي: {booking.totalPrice} ج.م</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default BookingsPage;

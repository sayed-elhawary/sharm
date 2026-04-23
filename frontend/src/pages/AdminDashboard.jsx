import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Edit, Trash2, CheckCircle, XCircle, 
  Upload, X, Image, Video, MapPin, Clock, 
  DollarSign, Eye, EyeOff, RefreshCw, Save
} from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('trips');
  const [showModal, setShowModal] = useState(false);
  const [editingTrip, setEditingTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [pickupLocations, setPickupLocations] = useState([]);
  const [dropoffLocations, setDropoffLocations] = useState([]);
  
  const [formData, setFormData] = useState({
    type: 'safari',
    title: { ar: '', en: '', it: '', he: '' },
    description: { ar: '', en: '', it: '', he: '' },
    price: { go: 0, back: 0, round: 0 },
    durationHours: 0,
    location: '',
    includes: { ar: '', en: '', it: '', he: '' },
    images: [],
    videos: [],
    mediaType: 'image',
    pickupLocations: [],
    dropoffLocations: [],
    isActive: true
  });

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin/login');
      return;
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin/login');
      return;
    }

    setLoading(true);
    try {
      console.log('Fetching trips from:', `${API_URL}/admin/trips`);
      const [tripsRes, bookingsRes] = await Promise.all([
        axios.get(`${API_URL}/admin/trips`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API_URL}/admin/bookings`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      console.log('Trips data:', tripsRes.data);
      console.log('Bookings data:', bookingsRes.data);
      setTrips(tripsRes.data);
      setBookings(bookingsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Error fetching data: ' + (error.response?.data?.message || error.message));
      if (error.response?.status === 401) {
        localStorage.removeItem('adminToken');
        navigate('/admin/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    const token = localStorage.getItem('adminToken');
    const uploadFormData = new FormData();
    files.forEach(file => uploadFormData.append('files', file));
    
    setUploading(true);
    try {
      const response = await axios.post(`${API_URL}/admin/upload`, uploadFormData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      const newFiles = response.data.files;
      setUploadedFiles([...uploadedFiles, ...newFiles]);
      
      // Separate images and videos
      const newImages = newFiles.filter(f => f.type === 'image').map(f => f.url);
      const newVideos = newFiles.filter(f => f.type === 'video').map(f => f.url);
      
      setFormData({
        ...formData,
        images: [...formData.images, ...newImages],
        videos: [...formData.videos, ...newVideos]
      });
      
      toast.success(`${files.length} file(s) uploaded successfully`);
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Upload failed: ' + (error.response?.data?.message || error.message));
    } finally {
      setUploading(false);
    }
  };

  const removeFile = (index, type) => {
    if (type === 'image') {
      const newImages = formData.images.filter((_, i) => i !== index);
      setFormData({ ...formData, images: newImages });
      const newUploadedFiles = uploadedFiles.filter((_, i) => i !== index);
      setUploadedFiles(newUploadedFiles);
    } else if (type === 'video') {
      const newVideos = formData.videos.filter((_, i) => i !== index);
      setFormData({ ...formData, videos: newVideos });
    }
  };

  const addPickupLocation = () => {
    setPickupLocations([...pickupLocations, {
      name: { ar: '', en: '', it: '', he: '' },
      address: '',
      price: 0
    }]);
  };

  const removePickupLocation = (index) => {
    const newLocations = pickupLocations.filter((_, i) => i !== index);
    setPickupLocations(newLocations);
    setFormData({ ...formData, pickupLocations: newLocations });
  };

  const updatePickupLocation = (index, field, value, lang = null) => {
    const newLocations = [...pickupLocations];
    if (lang && (field === 'name')) {
      newLocations[index].name[lang] = value;
    } else if (field === 'address') {
      newLocations[index].address = value;
    } else if (field === 'price') {
      newLocations[index].price = parseFloat(value);
    }
    setPickupLocations(newLocations);
    setFormData({ ...formData, pickupLocations: newLocations });
  };

  const addDropoffLocation = () => {
    setDropoffLocations([...dropoffLocations, {
      name: { ar: '', en: '', it: '', he: '' },
      address: '',
      price: 0
    }]);
  };

  const removeDropoffLocation = (index) => {
    const newLocations = dropoffLocations.filter((_, i) => i !== index);
    setDropoffLocations(newLocations);
    setFormData({ ...formData, dropoffLocations: newLocations });
  };

  const updateDropoffLocation = (index, field, value, lang = null) => {
    const newLocations = [...dropoffLocations];
    if (lang && (field === 'name')) {
      newLocations[index].name[lang] = value;
    } else if (field === 'address') {
      newLocations[index].address = value;
    } else if (field === 'price') {
      newLocations[index].price = parseFloat(value);
    }
    setDropoffLocations(newLocations);
    setFormData({ ...formData, dropoffLocations: newLocations });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('adminToken');
    
    // Prepare data for submission
    const submitData = {
      ...formData,
      pickupLocations: pickupLocations,
      dropoffLocations: dropoffLocations
    };
    
    try {
      if (editingTrip) {
        await axios.put(`${API_URL}/admin/trips/${editingTrip._id}`, submitData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Trip updated successfully');
      } else {
        await axios.post(`${API_URL}/admin/trips`, submitData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Trip added successfully');
      }
      fetchData();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error saving trip:', error);
      toast.error('Error saving trip: ' + (error.response?.data?.message || error.message));
    }
  };

  const resetForm = () => {
    setEditingTrip(null);
    setFormData({
      type: 'safari',
      title: { ar: '', en: '', it: '', he: '' },
      description: { ar: '', en: '', it: '', he: '' },
      price: { go: 0, back: 0, round: 0 },
      durationHours: 0,
      location: '',
      includes: { ar: '', en: '', it: '', he: '' },
      images: [],
      videos: [],
      mediaType: 'image',
      pickupLocations: [],
      dropoffLocations: [],
      isActive: true
    });
    setUploadedFiles([]);
    setPickupLocations([]);
    setDropoffLocations([]);
  };

  const handleEdit = (trip) => {
    setEditingTrip(trip);
    setFormData({
      type: trip.type,
      title: trip.title || { ar: '', en: '', it: '', he: '' },
      description: trip.description || { ar: '', en: '', it: '', he: '' },
      price: trip.price || { go: 0, back: 0, round: 0 },
      durationHours: trip.durationHours || 0,
      location: trip.location || '',
      includes: trip.includes || { ar: '', en: '', it: '', he: '' },
      images: trip.images || [],
      videos: trip.videos || [],
      mediaType: trip.mediaType || 'image',
      pickupLocations: trip.pickupLocations || [],
      dropoffLocations: trip.dropoffLocations || [],
      isActive: trip.isActive !== undefined ? trip.isActive : true
    });
    setPickupLocations(trip.pickupLocations || []);
    setDropoffLocations(trip.dropoffLocations || []);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this trip?')) {
      const token = localStorage.getItem('adminToken');
      try {
        await axios.delete(`${API_URL}/admin/trips/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Trip deleted successfully');
        fetchData();
      } catch (error) {
        console.error('Error deleting trip:', error);
        toast.error('Error deleting trip');
      }
    }
  };

  const updateBookingStatus = async (id, status) => {
    const token = localStorage.getItem('adminToken');
    try {
      await axios.put(`${API_URL}/admin/bookings/${id}`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(`Booking ${status}`);
      fetchData();
    } catch (error) {
      console.error('Error updating booking:', error);
      toast.error('Error updating booking');
    }
  };

  const toggleTripStatus = async (id, currentStatus) => {
    const token = localStorage.getItem('adminToken');
    try {
      await axios.put(`${API_URL}/admin/trips/${id}`, { isActive: !currentStatus }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(`Trip ${!currentStatus ? 'activated' : 'deactivated'}`);
      fetchData();
    } catch (error) {
      console.error('Error toggling trip status:', error);
      toast.error('Error updating trip status');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-24">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-dark">لوحة التحكم</h1>
        <div className="flex gap-3">
          <button
            onClick={fetchData}
            className="bg-gray-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-600 transition"
          >
            <RefreshCw size={20} /> تحديث
          </button>
          {activeTab === 'trips' && (
            <button
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
              className="bg-primary text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-primary/90 transition"
            >
              <Plus size={20} /> إضافة رحلة
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b">
        <button
          onClick={() => setActiveTab('trips')}
          className={`pb-2 px-4 transition-all duration-300 ${
            activeTab === 'trips' 
              ? 'border-b-2 border-primary text-primary font-semibold' 
              : 'text-gray-600 hover:text-primary'
          }`}
        >
          الرحلات ({trips.length})
        </button>
        <button
          onClick={() => setActiveTab('bookings')}
          className={`pb-2 px-4 transition-all duration-300 ${
            activeTab === 'bookings' 
              ? 'border-b-2 border-primary text-primary font-semibold' 
              : 'text-gray-600 hover:text-primary'
          }`}
        >
          الحجوزات ({bookings.length})
        </button>
      </div>

      {/* Trips List */}
      {activeTab === 'trips' && (
        <div className="overflow-x-auto">
          {trips.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <p className="text-gray-500 text-lg">لا توجد رحلات حالياً. أضف رحلة جديدة!</p>
            </div>
          ) : (
            <table className="w-full bg-white rounded-lg shadow">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3 text-right">الصورة</th>
                  <th className="p-3 text-right">العنوان</th>
                  <th className="p-3 text-right">النوع</th>
                  <th className="p-3 text-right">السعر (Round)</th>
                  <th className="p-3 text-right">الحالة</th>
                  <th className="p-3 text-right">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {trips.map(trip => (
                  <tr key={trip._id} className="border-t hover:bg-gray-50 transition">
                    <td className="p-3">
                      {trip.images && trip.images[0] ? (
                        <img 
                          src={trip.images[0]} 
                          alt={trip.title?.ar} 
                          className="w-12 h-12 object-cover rounded"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center">
                          <Image size={24} className="text-gray-400" />
                        </div>
                      )}
                    </td>
                    <td className="p-3 font-medium">{trip.title?.ar || 'بدون عنوان'} </td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        trip.type === 'safari' ? 'bg-orange-100 text-orange-700' :
                        trip.type === 'sea' ? 'bg-blue-100 text-blue-700' :
                        trip.type === 'hotel' ? 'bg-purple-100 text-purple-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {trip.type === 'safari' ? 'سفاري' :
                         trip.type === 'sea' ? 'رحلات بحرية' :
                         trip.type === 'hotel' ? 'فنادق' : 'مواصلات'}
                      </span>
                    </td>
                    <td className="p-3">{trip.price?.round || 0} ج.م</td>
                    <td className="p-3">
                      <button
                        onClick={() => toggleTripStatus(trip._id, trip.isActive)}
                        className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
                          trip.isActive 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {trip.isActive ? <Eye size={14} /> : <EyeOff size={14} />}
                        {trip.isActive ? 'نشط' : 'غير نشط'}
                      </button>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(trip)}
                          className="text-blue-500 hover:text-blue-700 transition p-1"
                          title="تعديل"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(trip._id)}
                          className="text-red-500 hover:text-red-700 transition p-1"
                          title="حذف"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Bookings List */}
      {activeTab === 'bookings' && (
        <div className="overflow-x-auto">
          {bookings.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <p className="text-gray-500 text-lg">لا توجد حجوزات حالياً</p>
            </div>
          ) : (
            <table className="w-full bg-white rounded-lg shadow">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3 text-right">العميل</th>
                  <th className="p-3 text-right">الرحلة</th>
                  <th className="p-3 text-right">التاريخ</th>
                  <th className="p-3 text-right">نوع الرحلة</th>
                  <th className="p-3 text-right">السعر</th>
                  <th className="p-3 text-right">الحالة</th>
                  <th className="p-3 text-right">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map(booking => (
                  <tr key={booking._id} className="border-t hover:bg-gray-50 transition">
                    <td className="p-3">
                      <div className="font-medium">{booking.userName}</div>
                      <small className="text-gray-500">{booking.phone}</small>
                      {booking.email && <div className="text-xs text-gray-400">{booking.email}</div>}
                    </td>
                    <td className="p-3">{booking.tripId?.title?.ar || 'رحلة محذوفة'}</td>
                    <td className="p-3">{new Date(booking.date).toLocaleDateString('ar-EG')}</td>
                    <td className="p-3">
                      <span className="text-xs">
                        {booking.tripType === 'go' ? 'ذهاب فقط' :
                         booking.tripType === 'back' ? 'عودة فقط' :
                         booking.tripType === 'round' ? 'ذهاب وعودة' : 'مواصلات'}
                      </span>
                      {booking.pickupLocation && (
                        <div className="text-xs text-gray-500 mt-1">
                          من: {booking.pickupLocation.name}
                        </div>
                      )}
                    </td>
                    <td className="p-3 font-semibold text-primary">{booking.totalPrice} ج.م</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                        booking.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {booking.status === 'confirmed' ? 'مؤكد' :
                         booking.status === 'cancelled' ? 'ملغي' : 'قيد المراجعة'}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        {booking.status !== 'confirmed' && (
                          <button
                            onClick={() => updateBookingStatus(booking._id, 'confirmed')}
                            className="text-green-500 hover:text-green-700 transition p-1"
                            title="تأكيد الحجز"
                          >
                            <CheckCircle size={18} />
                          </button>
                        )}
                        {booking.status !== 'cancelled' && (
                          <button
                            onClick={() => updateBookingStatus(booking._id, 'cancelled')}
                            className="text-red-500 hover:text-red-700 transition p-1"
                            title="إلغاء الحجز"
                          >
                            <XCircle size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Modal for Add/Edit Trip */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center">
                <h2 className="text-2xl font-bold text-dark">
                  {editingTrip ? 'تعديل رحلة' : 'إضافة رحلة جديدة'}
                </h2>
                <button
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="text-gray-400 hover:text-gray-600 transition"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {/* Basic Information */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <span className="w-1 h-6 bg-primary rounded"></span>
                    المعلومات الأساسية
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block mb-1 font-medium">نوع الرحلة *</label>
                      <select
                        value={formData.type}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                        className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      >
                        <option value="safari">سفاري</option>
                        <option value="sea">رحلات بحرية</option>
                        <option value="hotel">فنادق</option>
                        <option value="transfer">مواصلات</option>
                      </select>
                    </div>

                    <div>
                      <label className="block mb-1 font-medium">المدة (ساعات)</label>
                      <div className="relative">
                        <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                        <input
                          type="number"
                          value={formData.durationHours}
                          onChange={(e) => setFormData({ ...formData, durationHours: parseInt(e.target.value) })}
                          className="w-full pl-10 p-2 border rounded-lg"
                          placeholder="مثال: 5"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block mb-1 font-medium">الموقع</label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                        <input
                          type="text"
                          value={formData.location}
                          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                          className="w-full pl-10 p-2 border rounded-lg"
                          placeholder="مثال: شرم الشيخ"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block mb-1 font-medium">الحالة</label>
                      <div className="flex items-center gap-4 mt-2">
                        <label className="flex items-center gap-2">
                          <input
                            type="radio"
                            checked={formData.isActive === true}
                            onChange={() => setFormData({ ...formData, isActive: true })}
                            className="text-primary"
                          />
                          <span>نشط</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input
                            type="radio"
                            checked={formData.isActive === false}
                            onChange={() => setFormData({ ...formData, isActive: false })}
                            className="text-primary"
                          />
                          <span>غير نشط</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Title & Description - Arabic */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <span className="w-1 h-6 bg-primary rounded"></span>
                    المحتوى (عربي)
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block mb-1 font-medium">العنوان بالعربية *</label>
                      <input
                        type="text"
                        value={formData.title.ar}
                        onChange={(e) => setFormData({ 
                          ...formData, 
                          title: { ...formData.title, ar: e.target.value } 
                        })}
                        className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary"
                        required
                        placeholder="أدخل العنوان بالعربية"
                      />
                    </div>

                    <div>
                      <label className="block mb-1 font-medium">الوصف بالعربية *</label>
                      <textarea
                        value={formData.description.ar}
                        onChange={(e) => setFormData({ 
                          ...formData, 
                          description: { ...formData.description, ar: e.target.value } 
                        })}
                        className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary"
                        rows="4"
                        required
                        placeholder="أدخل الوصف بالعربية"
                      />
                    </div>

                    <div>
                      <label className="block mb-1 font-medium">الخدمات المشمولة (عربي)</label>
                      <textarea
                        value={formData.includes.ar}
                        onChange={(e) => setFormData({ 
                          ...formData, 
                          includes: { ...formData.includes, ar: e.target.value } 
                        })}
                        className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary"
                        rows="2"
                        placeholder="مثال: وجبة غداء - مشروبات - مرشد سياحي"
                      />
                    </div>
                  </div>
                </div>

                {/* Pricing */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <span className="w-1 h-6 bg-primary rounded"></span>
                    الأسعار
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block mb-1 font-medium">سعر الذهاب فقط *</label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                        <input
                          type="number"
                          value={formData.price.go}
                          onChange={(e) => setFormData({ 
                            ...formData, 
                            price: { ...formData.price, go: Number(e.target.value) } 
                          })}
                          className="w-full pl-10 p-2 border rounded-lg"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block mb-1 font-medium">سعر العودة فقط *</label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                        <input
                          type="number"
                          value={formData.price.back}
                          onChange={(e) => setFormData({ 
                            ...formData, 
                            price: { ...formData.price, back: Number(e.target.value) } 
                          })}
                          className="w-full pl-10 p-2 border rounded-lg"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block mb-1 font-medium">سعر الذهاب والعودة *</label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                        <input
                          type="number"
                          value={formData.price.round}
                          onChange={(e) => setFormData({ 
                            ...formData, 
                            price: { ...formData.price, round: Number(e.target.value) } 
                          })}
                          className="w-full pl-10 p-2 border rounded-lg"
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Media Upload */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <span className="w-1 h-6 bg-primary rounded"></span>
                    الصور والفيديوهات
                  </h3>
                  
                  <div>
                    <label className="block mb-2 font-medium">رفع ملفات (صور/فيديو)</label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary transition">
                      <input
                        type="file"
                        multiple
                        accept="image/*,video/*"
                        onChange={handleFileUpload}
                        className="hidden"
                        id="file-upload"
                        disabled={uploading}
                      />
                      <label
                        htmlFor="file-upload"
                        className="cursor-pointer flex flex-col items-center gap-2"
                      >
                        <Upload size={40} className="text-gray-400" />
                        <span className="text-gray-600">
                          {uploading ? 'جاري الرفع...' : 'اضغط لرفع الصور والفيديوهات'}
                        </span>
                        <span className="text-xs text-gray-400">(يدعم الصور والفيديوهات حتى 10 ميجابايت)</span>
                      </label>
                    </div>
                  </div>

                  {/* Preview uploaded files */}
                  {(formData.images.length > 0 || formData.videos.length > 0) && (
                    <div className="mt-4">
                      <label className="block mb-2 font-medium">الملفات المرفوعة</label>
                      <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
                        {formData.images.map((url, idx) => (
                          <div key={`img-${idx}`} className="relative group">
                            <img src={url} alt={`preview ${idx}`} className="w-full h-24 object-cover rounded-lg" />
                            <button
                              type="button"
                              onClick={() => removeFile(idx, 'image')}
                              className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                        {formData.videos.map((url, idx) => (
                          <div key={`vid-${idx}`} className="relative group">
                            <video src={url} className="w-full h-24 object-cover rounded-lg" />
                            <button
                              type="button"
                              onClick={() => removeFile(idx, 'video')}
                              className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Pickup Locations for Transfers */}
                {(formData.type === 'transfer' || editingTrip?.type === 'transfer') && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <span className="w-1 h-6 bg-primary rounded"></span>
                      <MapPin size={18} />
                      نقاط الانطلاق (Pickup)
                    </h3>
                    
                    {pickupLocations.map((location, idx) => (
                      <div key={idx} className="border rounded-lg p-3 mb-3 relative">
                        <button
                          type="button"
                          onClick={() => removePickupLocation(idx)}
                          className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                        >
                          <X size={16} />
                        </button>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-2">
                          <div>
                            <label className="block text-sm mb-1">الاسم (عربي)</label>
                            <input
                              type="text"
                              value={location.name.ar}
                              onChange={(e) => updatePickupLocation(idx, 'name', e.target.value, 'ar')}
                              className="w-full p-2 border rounded-lg text-sm"
                              placeholder="مثال: مطار شرم الشيخ"
                            />
                          </div>
                          <div>
                            <label className="block text-sm mb-1">السعر الإضافي</label>
                            <input
                              type="number"
                              value={location.price}
                              onChange={(e) => updatePickupLocation(idx, 'price', e.target.value)}
                              className="w-full p-2 border rounded-lg text-sm"
                              placeholder="0"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm mb-1">العنوان التفصيلي</label>
                            <input
                              type="text"
                              value={location.address}
                              onChange={(e) => updatePickupLocation(idx, 'address', e.target.value)}
                              className="w-full p-2 border rounded-lg text-sm"
                              placeholder="العنوان الكامل"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    <button
                      type="button"
                      onClick={addPickupLocation}
                      className="w-full border-2 border-dashed border-primary rounded-lg p-2 text-primary hover:bg-primary/5 transition"
                    >
                      + إضافة نقطة انطلاق
                    </button>
                  </div>
                )}

                {/* Dropoff Locations for Transfers */}
                {(formData.type === 'transfer' || editingTrip?.type === 'transfer') && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <span className="w-1 h-6 bg-primary rounded"></span>
                      <MapPin size={18} />
                      نقاط الوصول (Dropoff)
                    </h3>
                    
                    {dropoffLocations.map((location, idx) => (
                      <div key={idx} className="border rounded-lg p-3 mb-3 relative">
                        <button
                          type="button"
                          onClick={() => removeDropoffLocation(idx)}
                          className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                        >
                          <X size={16} />
                        </button>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-2">
                          <div>
                            <label className="block text-sm mb-1">الاسم (عربي)</label>
                            <input
                              type="text"
                              value={location.name.ar}
                              onChange={(e) => updateDropoffLocation(idx, 'name', e.target.value, 'ar')}
                              className="w-full p-2 border rounded-lg text-sm"
                              placeholder="مثال: فندق الأقصر"
                            />
                          </div>
                          <div>
                            <label className="block text-sm mb-1">السعر الإضافي</label>
                            <input
                              type="number"
                              value={location.price}
                              onChange={(e) => updateDropoffLocation(idx, 'price', e.target.value)}
                              className="w-full p-2 border rounded-lg text-sm"
                              placeholder="0"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm mb-1">العنوان التفصيلي</label>
                            <input
                              type="text"
                              value={location.address}
                              onChange={(e) => updateDropoffLocation(idx, 'address', e.target.value)}
                              className="w-full p-2 border rounded-lg text-sm"
                              placeholder="العنوان الكامل"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    <button
                      type="button"
                      onClick={addDropoffLocation}
                      className="w-full border-2 border-dashed border-primary rounded-lg p-2 text-primary hover:bg-primary/5 transition"
                    >
                      + إضافة نقطة وصول
                    </button>
                  </div>
                )}

                {/* Form Actions */}
                <div className="flex gap-4 pt-4 border-t">
                  <button
                    type="submit"
                    className="flex-1 bg-primary text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-primary/90 transition"
                  >
                    <Save size={20} />
                    {editingTrip ? 'تحديث الرحلة' : 'إضافة الرحلة'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      resetForm();
                    }}
                    className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-400 transition"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;

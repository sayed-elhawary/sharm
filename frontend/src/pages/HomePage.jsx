import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import Hero from '../components/Hero';
import TripCard from '../components/TripCard';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Anchor, Compass, Hotel, Car } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const HomePage = () => {
  const { t, i18n } = useTranslation();
  const [trips, setTrips] = useState([]);
  const [filteredTrips, setFilteredTrips] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [ref, inView] = useInView({ triggerOnce: true });

  const filters = [
    { id: 'all', name: t('filters.all'), icon: null },
    { id: 'safari', name: t('filters.safari'), icon: Compass },
    { id: 'sea', name: t('filters.sea'), icon: Anchor },
    { id: 'hotel', name: t('filters.hotel'), icon: Hotel },
    { id: 'transfer', name: t('filters.transfer'), icon: Car }
  ];

  useEffect(() => {
    fetchTrips();
  }, [i18n.language]);

  const fetchTrips = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/trips?lang=${i18n.language}`);
      console.log('Fetched trips:', response.data);
      setTrips(response.data);
      setFilteredTrips(response.data);
    } catch (error) {
      console.error('Error fetching trips:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterTrips = (filterId) => {
    setActiveFilter(filterId);
    if (filterId === 'all') {
      setFilteredTrips(trips);
    } else {
      setFilteredTrips(trips.filter(trip => trip.type === filterId));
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
    <div>
      <Hero />
      
      {/* Trips Section */}
      <div id="trips-section" className="container mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-dark mb-4">{t('home.featuredTrips')}</h2>
          <p className="text-gray-600 text-lg">{t('home.selectTrip')}</p>
        </motion.div>

        {/* Filters */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {filters.map(filter => (
            <motion.button
              key={filter.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => filterTrips(filter.id)}
              className={`px-6 py-2 rounded-full font-semibold transition-all duration-300 flex items-center gap-2 ${
                activeFilter === filter.id
                  ? 'bg-primary text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {filter.icon && <filter.icon size={18} />}
              {filter.name}
            </motion.button>
          ))}
        </div>

        {/* Trips Grid */}
        <motion.div
          ref={ref}
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {filteredTrips.map((trip, index) => (
            <TripCard key={trip._id} trip={trip} index={index} />
          ))}
        </motion.div>

        {filteredTrips.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">{t('home.noTrips')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;

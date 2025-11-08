import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from '../config/axios';
import { MapPinIcon, ClockIcon } from '@heroicons/react/24/outline';
import { formatDistanceToNow } from 'date-fns';

const FindFood = () => {
  const [listings, setListings] = useState([]);
  const [filters, setFilters] = useState({
    foodType: '',
    search: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchListings();
  }, [filters]);

  const fetchListings = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/food', { 
        params: { 
          status: 'available', 
          ...filters,
          lat: 20.5937, // Default to India center
          lng: 78.9629,
          radius: 50 // 50km radius
        } 
      });
      setListings(res.data.data);
    } catch (error) {
      console.error('Error fetching listings:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Find Food Near You</h1>

      {/* Filters */}
      <div className="card mb-6 flex flex-col md:flex-row gap-4">
        <input
          type="text"
          placeholder="Search food..."
          className="input-field flex-1"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
        <select
          className="input-field md:w-48"
          value={filters.foodType}
          onChange={(e) => setFilters({ ...filters, foodType: e.target.value })}
        >
          <option value="">All Types</option>
          <option value="veg">Vegetarian</option>
          <option value="non-veg">Non-Vegetarian</option>
          <option value="vegan">Vegan</option>
          <option value="eggetarian">Eggetarian</option>
        </select>
      </div>

      {/* Listings Grid */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : listings.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map(listing => (
            <Link to={`/food/${listing._id}`} key={listing._id} className="card hover:shadow-lg transition group">
              {listing.images[0] && (
                <img
                  src={listing.images[0]}
                  alt={listing.title}
                  className="w-full h-48 object-cover rounded-lg mb-4 group-hover:scale-105 transition-transform"
                />
              )}
              
              <h3 className="text-xl font-semibold mb-2 group-hover:text-primary-600">{listing.title}</h3>
              <p className="text-gray-600 text-sm mb-4 line-clamp-2">{listing.description}</p>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-center text-gray-600">
                  <MapPinIcon className="w-4 h-4 mr-2" />
                  <span className="truncate">{listing.location.address}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <ClockIcon className="w-4 h-4 mr-2" />
                  Expires {formatDistanceToNow(new Date(listing.expiryTime), { addSuffix: true })}
                </div>
              </div>
              
              <div className="mt-4 flex justify-between items-center">
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                  {listing.foodType}
                </span>
                <span className="text-primary-600 font-semibold">
                  {listing.quantity}
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="card text-center py-12">
          <p className="text-gray-600 mb-4">No food listings found in your area.</p>
          <Link to="/post-food" className="btn-primary">
            Be the first to post!
          </Link>
        </div>
      )}
    </div>
  );
};

export default FindFood;
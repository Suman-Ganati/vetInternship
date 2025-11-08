import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from '../config/axios';
import { useAuth } from '../context/AuthContext';
import { MapPinIcon, ClockIcon } from '@heroicons/react/24/outline';
import { format } from 'date-fns';

const MyListings = () => {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyListings();
  }, []);

  const fetchMyListings = async () => {
    try {
      const res = await axios.get('/api/food', { 
        params: { 
          donor: user.id,
          limit: 100
        } 
      });
      setListings(res.data.data);
    } catch (error) {
      console.error('Error fetching listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    
    try {
      await axios.delete(`/api/food/${id}`);
      toast.success('Listing deleted successfully');
      fetchMyListings();
    } catch (error) {
      toast.error('Failed to delete listing');
    }
  };

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Food Listings</h1>
        <Link to="/post-food" className="btn-primary">
          + Post New Food
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {listings.length > 0 ? listings.map(listing => (
          <div key={listing._id} className="card">
            {listing.images[0] && (
              <img src={listing.images[0]} alt={listing.title} className="w-full h-48 object-cover rounded-lg mb-4" />
            )}
            
            <h3 className="text-xl font-semibold mb-2">{listing.title}</h3>
            <p className="text-gray-600 text-sm mb-4 line-clamp-2">{listing.description}</p>
            
            <div className="space-y-2 text-sm mb-4">
              <div className="flex items-center text-gray-600">
                <MapPinIcon className="w-4 h-4 mr-2" />
                {listing.location.address}
              </div>
              <div className="flex items-center text-gray-600">
                <ClockIcon className="w-4 h-4 mr-2" />
                Expires {format(new Date(listing.expiryTime), 'PPp')}
              </div>
            </div>

            <div className="flex justify-between items-center">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                listing.status === 'available' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {listing.status}
              </span>
              <span className="text-primary-600 font-semibold">{listing.quantity}</span>
            </div>

            <div className="mt-4 flex gap-2">
              {listing.status === 'available' && (
                <>
                  <Link to={`/food/${listing._id}`} className="btn-primary text-sm flex-1">
                    View Details
                  </Link>
                  <button onClick={() => handleDelete(listing._id)} className="btn-secondary text-sm">
                    Delete
                  </button>
                </>
              )}
              {listing.status === 'delivered' && (
                <Link to={`/food/${listing._id}`} className="btn-secondary text-sm flex-1 text-center">
                  Download Receipt
                </Link>
              )}
            </div>
          </div>
        )) : (
          <div className="card text-center py-12 col-span-full">
            <p className="text-gray-600 mb-4">You haven't posted any food yet.</p>
            <Link to="/post-food" className="btn-primary">
              Post Your First Food Listing
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyListings;
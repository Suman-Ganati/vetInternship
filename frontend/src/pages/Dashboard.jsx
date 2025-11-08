import { useEffect, useState } from 'react';
import axios from '../config/axios';
import { Link } from 'react-router-dom';
import { 
  MapPinIcon, 
  ClockIcon, 
  UsersIcon, 
  HandRaisedIcon,
  PlusCircleIcon, // <-- ADDED THIS
  MagnifyingGlassIcon // <-- ADDED THIS
} from '@heroicons/react/24/outline';
import { formatDistanceToNow } from 'date-fns';

const Dashboard = () => {
  const [stats, setStats] = useState({});
  const [recentListings, setRecentListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // For regular users, fetch their stats
      const userRes = await axios.get('/api/auth/me');
      const user = userRes.data.data;
      
      // Get recent listings
      const listingsRes = await axios.get('/api/food', { params: { limit: 5 } });
      
      setStats({
        totalDonations: user.totalDonations || 0,
        totalReceived: user.totalReceived || 0,
        totalVolunteered: user.totalVolunteered || 0
      });
      
      setRecentListings(listingsRes.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card bg-primary-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Food Donated</p>
              <p className="text-3xl font-bold text-primary-600">{stats.totalDonations}</p>
            </div>
            <HandRaisedIcon className="w-10 h-10 text-primary-600 opacity-50" />
          </div>
        </div>
        
        <div className="card bg-green-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Food Received</p>
              <p className="text-3xl font-bold text-green-600">{stats.totalReceived}</p>
            </div>
            <UsersIcon className="w-10 h-10 text-green-600 opacity-50" />
          </div>
        </div>
        
        <div className="card bg-blue-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Volunteer Work</p>
              <p className="text-3xl font-bold text-blue-600">{stats.totalVolunteered}</p>
            </div>
            <MapPinIcon className="w-10 h-10 text-blue-600 opacity-50" />
          </div>
        </div>
      </div>

      {/* Recent Listings */}
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Recent Food Listings</h2>
          <Link to="/find-food" className="text-primary-600 font-medium hover:underline">
            View All
          </Link>
        </div>
        
        {recentListings.length > 0 ? (
          <div className="space-y-4">
            {recentListings.map(listing => (
              <Link to={`/food/${listing._id}`} key={listing._id} className="block p-4 border rounded-lg hover:bg-gray-50 transition">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold">{listing.title}</h3>
                    <p className="text-sm text-gray-600">{listing.quantity} • {listing.foodType}</p>
                  </div>
                  <span className="text-xs text-gray-500">
                    {formatDistanceToNow(new Date(listing.createdAt), { addSuffix: true })}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-gray-600">No recent listings found.</p>
        )}
      </div>

      {/* Quick Actions */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link to="/post-food" className="card text-center hover:bg-primary-50 transition">
          <PlusCircleIcon className="w-12 h-12 text-primary-600 mx-auto mb-2" />
          <h3 className="font-semibold">Post Food</h3>
          <p className="text-sm text-gray-600">Share your surplus food</p>
        </Link>
        
        <Link to="/find-food" className="card text-center hover:bg-green-50 transition">
          <MagnifyingGlassIcon className="w-12 h-12 text-green-600 mx-auto mb-2" />
          <h3 className="font-semibold">Find Food</h3>
          <p className="text-sm text-gray-600">Browse available food</p>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
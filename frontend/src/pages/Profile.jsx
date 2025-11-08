import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from '../config/axios';
import toast from 'react-hot-toast';
import MapPicker from '../components/MapPicker';

const Profile = () => {
  const { user, fetchUser } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    coordinates: [0, 0]
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        phone: user.phone,
        address: user.location.address,
        coordinates: user.location.coordinates.coordinates
      });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.put('/api/auth/profile', formData);
      toast.success('Profile updated successfully!');
      fetchUser(); // Refresh user data
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleLocationSelect = (coords) => {
    setFormData({ ...formData, coordinates: coords });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">My Profile</h1>
      
      <form onSubmit={handleSubmit} className="card space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2">Full Name</label>
          <input
            type="text"
            className="input-field"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Email (cannot change)</label>
          <input
            type="email"
            className="input-field bg-gray-100"
            value={user?.email}
            disabled
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Phone</label>
          <input
            type="tel"
            className="input-field"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Address</label>
          <textarea
            className="input-field"
            rows="2"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Update Location on Map</label>
          <div className="border rounded-lg overflow-hidden">
            <MapPicker 
              onLocationSelect={handleLocationSelect} 
              defaultCenter={{ 
                lat: formData.coordinates[1] || 20.5937, 
                lng: formData.coordinates[0] || 78.9629 
              }}
            />
          </div>
        </div>

        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? 'Updating...' : 'Update Profile'}
        </button>
      </form>

      {/* Stats */}
      <div className="card mt-6">
        <h2 className="text-xl font-bold mb-4">Your Impact</h2>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-primary-600">{user?.totalDonations || 0}</p>
            <p className="text-sm text-gray-600">Food Donated</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-green-600">{user?.totalReceived || 0}</p>
            <p className="text-sm text-gray-600">Food Received</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-blue-600">{user?.totalVolunteered || 0}</p>
            <p className="text-sm text-gray-600">Volunteer Work</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
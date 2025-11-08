import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../config/axios';
import toast from 'react-hot-toast';
import MapPicker from '../components/MapPicker';

const PostFood = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    quantity: '',
    foodType: 'veg',
    category: 'cooked',
    expiryTime: '',
    address: '',
    coordinates: [0, 0],
    isSafeFood: false
  });
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const data = new FormData();
    Object.keys(formData).forEach(key => {
      if (key === 'coordinates') {
        data.append(key, JSON.stringify(formData[key]));
      } else {
        data.append(key, formData[key]);
      }
    });
    
    images.forEach(image => data.append('images', image));

    try {
      await axios.post('/api/food', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Food listing created successfully!');
      navigate('/my-listings');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  const handleLocationSelect = (coords) => {
    setFormData({ ...formData, coordinates: coords });
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Post Food for Sharing</h1>
      
      <form onSubmit={handleSubmit} className="card space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2">Food Title *</label>
          <input
            type="text"
            className="input-field"
            placeholder="e.g., Leftover biryani from wedding"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Description *</label>
          <textarea
            className="input-field"
            rows="3"
            placeholder="Describe the food, ingredients, etc."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            required
            disabled={loading}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Quantity *</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., 20 plates, 5kg"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
              required
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Food Type *</label>
            <select
              className="input-field"
              value={formData.foodType}
              onChange={(e) => setFormData({ ...formData, foodType: e.target.value })}
              disabled={loading}
            >
              <option value="veg">Vegetarian</option>
              <option value="non-veg">Non-Vegetarian</option>
              <option value="vegan">Vegan</option>
              <option value="eggetarian">Eggetarian</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Category</label>
            <select
              className="input-field"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              disabled={loading}
            >
              <option value="cooked">Cooked Food</option>
              <option value="raw">Raw Ingredients</option>
              <option value="packed">Packed Food</option>
              <option value="fruits">Fruits</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Expiry Time *</label>
            <input
              type="datetime-local"
              className="input-field"
              value={formData.expiryTime}
              onChange={(e) => setFormData({ ...formData, expiryTime: e.target.value })}
              required
              disabled={loading}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Address *</label>
          <input
            type="text"
            className="input-field"
            placeholder="Full pickup address"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            required
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Select Location on Map</label>
          <div className="border rounded-lg overflow-hidden">
            <MapPicker 
              onLocationSelect={handleLocationSelect} 
              defaultCenter={{ lat: 20.5937, lng: 78.9629 }} // India center
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">Click on the map to set pickup location</p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Upload Images</label>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => setImages(Array.from(e.target.files))}
            className="input-field"
            disabled={loading}
          />
        </div>

        <div className="flex items-center space-x-3">
          <input
            type="checkbox"
            id="isSafeFood"
            checked={formData.isSafeFood}
            onChange={(e) => setFormData({ ...formData, isSafeFood: e.target.checked })}
            required
            disabled={loading}
            className="w-5 h-5 text-primary-600"
          />
          <label htmlFor="isSafeFood" className="text-sm">
            I confirm this food is safe, properly covered, and follows FSSAI hygiene standards *
          </label>
        </div>

        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? 'Posting...' : 'Post Food'}
        </button>
      </form>
    </div>
  );
};

export default PostFood;
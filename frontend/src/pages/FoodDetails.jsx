import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from '../config/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { MapPinIcon, ClockIcon, UserIcon, QrCodeIcon } from '@heroicons/react/24/outline';
import { format } from 'date-fns';

const FoodDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchListing();
  }, [id]);

  const fetchListing = async () => {
    try {
      const res = await axios.get(`/api/food/${id}`);
      setListing(res.data.data);
    } catch (error) {
      toast.error('Failed to load listing details');
    } finally {
      setLoading(false);
    }
  };

  const handleClaim = async () => {
    try {
      await axios.put(`/api/food/${id}/claim`);
      toast.success('Food claimed successfully!');
      fetchListing(); // Refresh data
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to claim food');
    }
  };

  const handleDownloadReceipt = async () => {
    try {
      const response = await axios.get(`/api/food/${id}/receipt`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `receipt-${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error('Failed to download receipt');
    }
  };

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;
  if (!listing) return <div>Listing not found</div>;

  const isOwner = listing.donor._id === user?.id;
  const isClaimed = listing.status !== 'available';
  const canClaim = !isOwner && !isClaimed && user?.role === 'receiver';

  return (
    <div className="max-w-4xl mx-auto">
      <Link to="/find-food" className="text-primary-600 hover:underline mb-4 inline-block">
        ← Back to listings
      </Link>

      <div className="card">
        {/* Images */}
        {listing.images.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            {listing.images.map((img, idx) => (
              <img key={idx} src={img} alt={`${listing.title} - ${idx + 1}`} className="rounded-lg" />
            ))}
          </div>
        )}

        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">{listing.title}</h1>
            <p className="text-gray-600">{listing.description}</p>
          </div>
          {listing.qrCode && (
            <div className="text-center">
              <img src={listing.qrCode} alt="QR Code" className="w-24 h-24" />
              <p className="text-xs text-gray-500 mt-1">Scan for details</p>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="space-y-4">
            <div className="flex items-center">
              <MapPinIcon className="w-5 h-5 mr-3 text-gray-500" />
              <span>{listing.location.address}</span>
            </div>
            <div className="flex items-center">
              <ClockIcon className="w-5 h-5 mr-3 text-gray-500" />
              <span>Expires {format(new Date(listing.expiryTime), 'PPpp')}</span>
            </div>
            <div className="flex items-center">
              <UserIcon className="w-5 h-5 mr-3 text-gray-500" />
              <span>Posted by {listing.donor.name}</span>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-sm text-gray-600">Quantity:</span>
              <p className="font-semibold">{listing.quantity}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Type:</span>
              <p className="font-semibold capitalize">{listing.foodType}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Status:</span>
              <p className="font-semibold capitalize">{listing.status}</p>
            </div>
          </div>
        </div>

        {/* Safety Guidelines */}
        {listing.isSafeFood && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-green-800 mb-2">✅ Safety Verified</h3>
            <p className="text-sm text-green-700">This food has been confirmed safe by the donor and follows basic hygiene standards.</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap gap-4">
          {canClaim && (
            <button onClick={handleClaim} className="btn-primary">
              Claim This Food
            </button>
          )}
          
          {isOwner && listing.status === 'delivered' && (
            <button onClick={handleDownloadReceipt} className="btn-secondary">
              <QrCodeIcon className="w-5 h-5 inline mr-2" />
              Download Tax Receipt
            </button>
          )}

          {!isOwner && (
            <Link to={`/chat/${listing._id}`} className="btn-secondary">
              Chat with Donor
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default FoodDetails;
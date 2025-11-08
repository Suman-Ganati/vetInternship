import { useEffect, useState } from 'react';
import axios from '../config/axios';
import { BellIcon } from '@heroicons/react/24/outline';
import { formatDistanceToNow } from 'date-fns';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get('/api/notifications');
      setNotifications(res.data.data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await axios.put(`/api/notifications/${id}/read`);
      fetchNotifications();  // Refresh list
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await axios.put('/api/notifications/read-all');
      fetchNotifications();  // Refresh list
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Notifications</h1>
        <button onClick={markAllAsRead} className="btn-secondary text-sm">
          Mark All as Read
        </button>
      </div>

      {notifications.length > 0 ? (
        <div className="space-y-4">
          {notifications.map((notif) => (
            <div key={notif._id} className={`card flex items-start space-x-4 ${notif.read ? 'bg-gray-50' : 'bg-blue-50'}`}>
              <BellIcon className="w-6 h-6 text-primary-600" />
              <div className="flex-1">
                <h3 className="font-semibold">{notif.title}</h3>
                <p className="text-sm text-gray-600">{notif.message}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                </p>
              </div>
              {!notif.read && (
                <button onClick={() => markAsRead(notif._id)} className="text-primary-600 text-sm hover:underline">
                  Mark as Read
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-12">
          <BellIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No notifications yet.</p>
        </div>
      )}
    </div>
  );
};

export default Notifications;
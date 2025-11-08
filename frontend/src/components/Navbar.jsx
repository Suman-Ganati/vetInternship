import { Link } from 'react-router-dom';
import { BellIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Navbar = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
  };

  return (
    <nav className="bg-primary-600 text-white shadow-lg">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/dashboard" className="text-2xl font-bold flex items-center gap-2">
          🌾 Annapurna
        </Link>
        
        <div className="flex items-center space-x-6">
          <Link to="/notifications" className="relative hover:text-primary-100 transition">
            <BellIcon className="w-6 h-6" />
            <span className="absolute -top-1 -right-1 bg-red-500 text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
              3
            </span>
          </Link>
          
          <div className="flex items-center space-x-3">
            <UserCircleIcon className="w-8 h-8" />
            <div className="text-sm">
              <p className="font-medium">{user?.name}</p>
              <p className="text-xs opacity-90 capitalize">{user?.role}</p>
            </div>
          </div>
          
          <button onClick={handleLogout} className="btn-secondary text-sm">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
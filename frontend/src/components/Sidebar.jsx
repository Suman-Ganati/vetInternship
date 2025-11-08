import { NavLink } from 'react-router-dom';
import { 
  HomeIcon, 
  PlusCircleIcon, 
  MagnifyingGlassIcon, 
  ListBulletIcon,
  UserIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();

  const links = [
    { to: '/dashboard', icon: HomeIcon, label: 'Dashboard' },
    { to: '/post-food', icon: PlusCircleIcon, label: 'Post Food', roles: ['donor', 'admin'] },
    { to: '/find-food', icon: MagnifyingGlassIcon, label: 'Find Food' },
    { to: '/my-listings', icon: ListBulletIcon, label: 'My Listings' },
    { to: '/profile', icon: UserIcon, label: 'Profile' },
    { to: '/admin', icon: ChartBarIcon, label: 'Admin Panel', roles: ['admin'] },
  ];

  const filteredLinks = links.filter(link => 
    !link.roles || link.roles.includes(user?.role)
  );

  return (
    <aside className="w-64 bg-white shadow-md h-[calc(100vh-64px)] sticky top-16">
      <nav className="p-4 space-y-1">
        {filteredLinks.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
                isActive
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`
            }
          >
            <link.icon className="w-5 h-5" />
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
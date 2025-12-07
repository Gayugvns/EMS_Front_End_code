import React, { memo } from 'react';
import { FiBell, FiSearch, FiHelpCircle } from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import { Link } from 'react-router-dom';

const Header = memo(() => {
  const { user, logout } = useAuth();

  // Get user ID from user object or fallback
  const userId = user?.id || user?._id || '';

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-corporate-gray-200">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Search Bar */}
        <div className="flex-1 max-w-lg">
        
        </div>

        {/* Right Actions */}
        <div className="flex items-center space-x-4">
          <button className="p-2 rounded-lg hover:bg-corporate-gray-100 transition-colors relative">
            <FiBell size={20} className="text-corporate-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          <button className="p-2 rounded-lg hover:bg-corporate-gray-100 transition-colors">
            <FiHelpCircle size={20} className="text-corporate-gray-600" />
          </button>

          <div className="relative group">
            <div className="flex items-center space-x-3 cursor-pointer">
              <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-primary-600 font-medium">
                  {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                </span>
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-medium text-corporate-gray-900">
                  {user?.name || 'User'}
                </p>
                <p className="text-xs text-corporate-gray-500">
                  {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Employee'}
                </p>
              </div>
            </div>

            {/* Dropdown */}
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-corporate-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
              <div className="py-2">
                {/* Profile link with user's ID */}
                {userId && (
                  <Link 
                    to={`/profile/${userId}`} 
                    className="block px-4 py-2 text-sm text-corporate-gray-700 hover:bg-corporate-gray-100"
                  >
                    My Profile
                  </Link>
                )}
                
                {/* Alternative: Direct to general profile page which will get current user */}
                {/* <Link 
                  to="/profile" 
                  className="block px-4 py-2 text-sm text-corporate-gray-700 hover:bg-corporate-gray-100"
                >
                  Profile
                </Link> */}
                
                <button
                  onClick={logout}
                  className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
});

export default Header;
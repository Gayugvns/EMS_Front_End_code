// src/components/layout/Sidebar.jsx
import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  HomeIcon,
  UsersIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
  UserGroupIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';

const Sidebar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Helper to safely get user ID
  const getUserId = () => user?.id || user?._id;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Navigation items for admin
  const adminNavItems = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: HomeIcon,
    },
    {
      name: 'Employee List',
      href: '/employees',
      icon: UsersIcon,
    },
  ];

  // Navigation items for regular user - Always available when user exists
  const userNavItems = [
    
    {
      name: 'Employee Details',
      href: '/employees',
      icon: UsersIcon
    }
  ];

  // Show nav items based on user presence and role
  const navItems = user ? (isAdmin ? adminNavItems : userNavItems) : [];

  const sidebarWidth = isCollapsed ? 'w-20' : 'w-64';
  const bgLinear = 'bg-gradient-to-br from-blue-500 to-blue-600';

  return (
    <div className={`flex flex-col h-screen bg-white border-r border-gray-200 shadow-xl transition-all duration-300 ${sidebarWidth}`}>
      {/* Logo Section */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
        {!isCollapsed ? (
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 ${bgLinear} rounded-lg flex items-center justify-center shadow-md`}>
              <span className="text-white font-bold text-lg">EMS</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">EmployeeMS</h1>
              <p className="text-xs text-gray-500">{isAdmin ? 'Admin Panel' : 'User Portal'}</p>
            </div>
          </div>
        ) : (
          <div className={`w-10 h-10 ${bgLinear} rounded-lg flex items-center justify-center shadow-md mx-auto`}>
            <span className="text-white font-bold">E</span>
          </div>
        )}
        
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors hidden lg:block"
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? (
            <ChevronRightIcon className="w-5 h-5 text-gray-500" />
          ) : (
            <ChevronLeftIcon className="w-5 h-5 text-gray-500" />
          )}
        </button>
      </div>

      {/* User Profile */}
      {!isCollapsed && user && (
        <div className="px-4 py-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="relative flex-shrink-0">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <UserCircleIcon className="w-8 h-8 text-blue-600" />
              </div>
              <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${isAdmin ? 'bg-green-500' : 'bg-blue-500'}`}></div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {user.name || user.firstName || 'User'}
              </p>
              <p className="text-xs text-gray-500 capitalize mt-0.5">
                {user.role || (isAdmin ? 'Admin' : 'Employee')}
              </p>
              {getUserId() && (
                <p className="text-xs text-gray-400 mt-1 truncate">
                  ID: {getUserId().substring(0, 8)}...
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.href}
            to={item.href}
            className={({ isActive }) => `
              flex items-center px-3 py-2.5 rounded-lg transition-all duration-200
              ${isActive
                ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600 font-semibold'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }
            `}
            end={item.href === '/dashboard'}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            {!isCollapsed && (
              <span className="ml-3 whitespace-nowrap text-sm">
                {item.name}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Logout Button */}
      <div className="px-3 py-4 border-t border-gray-200">
        <button
          onClick={handleLogout}
          className={`
            flex items-center w-full px-3 py-2.5 rounded-lg transition-colors duration-200
            text-red-600 hover:bg-red-50 hover:text-red-700
          `}
        >
          <ArrowRightOnRectangleIcon className="w-5 h-5 flex-shrink-0" />
          {!isCollapsed && (
            <span className="ml-3 whitespace-nowrap text-sm font-medium">
              Logout
            </span>
          )}
        </button>
      </div>

      {/* Role Badge */}
      {!isCollapsed && user && (
        <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
          <div className={`text-xs font-medium px-2 py-1 rounded text-center ${isAdmin ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
            {isAdmin ? 'Administrator Access' : 'Employee Access'}
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;

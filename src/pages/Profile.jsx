// src/pages/Profile.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { employeeService } from '../services/employeeService';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { 
  UserCircleIcon, 
  EnvelopeIcon, 
  PhoneIcon, 
  BuildingOfficeIcon, 
  BriefcaseIcon,
  CurrencyDollarIcon,
  CalendarIcon,
  MapPinIcon,
  PencilIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline';

const Profile = () => {
  const { id } = useParams(); // Get user ID from URL if provided
  const navigate = useNavigate();
  const { user: currentUser, isAdmin } = useAuth();
  
  // If no ID in URL, use current logged-in user
  const userId = id || currentUser?.id || currentUser?._id;
  
  const [profileUser, setProfileUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (userId) {
      fetchUserProfile();
    }
  }, [userId]);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      setError('');
      
      // If it's the current user and we have data in auth context, use it
      if (userId === currentUser?.id || userId === currentUser?._id) {
        setProfileUser(currentUser);
        setLoading(false);
        return;
      }
      
      // Otherwise, fetch from API
      const response = await employeeService.getById(userId);
      if (response) {
        setProfileUser(response);
      } else {
        setError('User not found');
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error || !profileUser) {
    return (
      <div className="p-6">
        <Card>
          <div className="text-center py-12">
            <UserCircleIcon className="w-16 h-16 text-gray-400 mx-auto" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">Profile not found</h3>
            <p className="mt-2 text-gray-600">{error || 'User profile could not be loaded'}</p>
            <Button
              onClick={() => navigate('/')}
              variant="primary"
              className="mt-6"
            >
              <ArrowLeftIcon className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const isOwnProfile = userId === currentUser?.id || userId === currentUser?._id;
  const canEdit = isOwnProfile || isAdmin;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Button
            onClick={() => navigate(-1)}
            variant="outline"
            size="sm"
          >
            <ArrowLeftIcon className="w-4 h-4 mr-2" />
            Back
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">
            {isOwnProfile ? 'My Profile' : 'User Profile'}
          </h1>
        </div>
        
       
      </div>

      <Card className="mb-6">
        <div className="p-6">
          {/* Profile Header */}
          <div className="flex items-start space-x-6 mb-8">
            <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center">
              <UserCircleIcon className="w-16 h-16 text-blue-600" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900">
                {profileUser.name || `${profileUser.firstName} ${profileUser.lastName}`}
              </h2>
              <p className="text-gray-600 mb-2">{profileUser.position || profileUser.role}</p>
              
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center space-x-2">
                  <BuildingOfficeIcon className="w-5 h-5 text-gray-400" />
                  <span className="text-gray-700">{profileUser.department || '-'}</span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    profileUser.status === 'active'
                      ? 'bg-green-100 text-green-800'
                      : profileUser.status === 'inactive'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {profileUser.status || '-'}
                  </span>
                </div>
                
                {profileUser.role && (
                  <div className="flex items-center space-x-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {profileUser.role.charAt(0).toUpperCase() + profileUser.role.slice(1)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Contact Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
              <div className="space-y-4">
                <DetailItem
                  icon={EnvelopeIcon}
                  label="Email"
                  value={profileUser.email}
                />
                <DetailItem
                  icon={PhoneIcon}
                  label="Phone"
                  value={profileUser.phone || '-'}
                />
                {profileUser.dateOfJoining && (
                  <DetailItem
                    icon={CalendarIcon}
                    label="Date of Joining"
                    value={new Date(profileUser.dateOfJoining).toLocaleDateString()}
                  />
                )}
              </div>
            </div>

            {/* Employment Details */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Employment Details</h3>
              <div className="space-y-4">
                <DetailItem
                  icon={BriefcaseIcon}
                  label="Position"
                  value={profileUser.position || profileUser.role}
                />
                <DetailItem
                  icon={BuildingOfficeIcon}
                  label="Department"
                  value={profileUser.department || '-'}
                />
                {profileUser.salary && (
                  <DetailItem
                    icon={CurrencyDollarIcon}
                    label="Salary"
                    value={`₹${profileUser.salary.toLocaleString()}`}
                  />
                )}
              </div>
            </div>

            {/* Address Information */}
            {profileUser.address && (
              <div className="md:col-span-2">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Address</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-start space-x-3">
                    <MapPinIcon className="w-5 h-5 text-gray-400 mt-1" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1">
                      {profileUser.address.street && (
                        <div>
                          <p className="text-sm text-gray-500">Street</p>
                          <p className="font-medium">{profileUser.address.street}</p>
                        </div>
                      )}
                      {profileUser.address.city && (
                        <div>
                          <p className="text-sm text-gray-500">City</p>
                          <p className="font-medium">{profileUser.address.city}</p>
                        </div>
                      )}
                      {profileUser.address.state && (
                        <div>
                          <p className="text-sm text-gray-500">State</p>
                          <p className="font-medium">{profileUser.address.state}</p>
                        </div>
                      )}
                      {profileUser.address.zipCode && (
                        <div>
                          <p className="text-sm text-gray-500">Zip Code</p>
                          <p className="font-medium">{profileUser.address.zipCode}</p>
                        </div>
                      )}
                      {profileUser.address.country && (
                        <div className="md:col-span-2">
                          <p className="text-sm text-gray-500">Country</p>
                          <p className="font-medium">{profileUser.address.country}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Additional Information */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <InfoBox
                label="Employee ID"
                value={profileUser._id || profileUser.id || 'N/A'}
              />
              {profileUser.createdAt && (
                <InfoBox
                  label="Member Since"
                  value={new Date(profileUser.createdAt).toLocaleDateString()}
                />
              )}
              {isOwnProfile && (
                <InfoBox
                  label="Account Type"
                  value={profileUser.role ? profileUser.role.charAt(0).toUpperCase() + profileUser.role.slice(1) : 'User'}
                />
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Note if viewing someone else's profile */}
      {!isOwnProfile && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-blue-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <p className="text-sm text-blue-700">
              You are viewing {profileUser.firstName}'s profile. Contact an administrator for changes.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper Component for Detail Items
const DetailItem = ({ icon: Icon, label, value }) => (
  <div className="flex items-center space-x-3">
    <Icon className="w-5 h-5 text-gray-400" />
    <div className="flex-1">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  </div>
);

// Helper Component for Info Box
const InfoBox = ({ label, value }) => (
  <div className="bg-gray-50 p-3 rounded-lg">
    <p className="text-sm text-gray-500 mb-1">{label}</p>
    <p className="font-medium text-gray-900 break-all">{value}</p>
  </div>
);

export default Profile;
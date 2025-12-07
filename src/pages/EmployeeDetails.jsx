// src/pages/EmployeeDetails.jsx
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
  CheckCircleIcon,
  XCircleIcon,
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';

const EmployeeDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, isAdmin } = useAuth();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Check if this is the current user's own profile
  const isOwnProfile = id === currentUser?.id || id === currentUser?._id;

  useEffect(() => {
    fetchEmployee();
  }, [id]);

  const fetchEmployee = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log(`Fetching employee data for ID: ${id}`);
      
      // Always fetch from API, don't use JWT data
      const data = await employeeService.getById(id);
      
      if (data) {
        console.log('Employee data fetched from API:', data);
        setEmployee(data);
      } else {
        console.log('No employee data returned from API');
        setError('Employee not found');
      }
    } catch (error) {
      console.error('Error fetching employee from API:', error);
      setError('Failed to load employee details');
      
      // If API fails and it's own profile, fallback to JWT data
      if (isOwnProfile && currentUser) {
        console.log('API failed, falling back to JWT data');
        setEmployee({
          ...currentUser,
          firstName: currentUser.name?.split(' ')[0] || currentUser.firstName || '',
          lastName: currentUser.name?.split(' ')[1] || currentUser.lastName || '',
          position: currentUser.position || currentUser.role || '',
          department: currentUser.department || '',
          salary: currentUser.salary || 0,
          phone: currentUser.phone || '',
          dateOfJoining: currentUser.dateOfJoining || currentUser.createdAt || new Date().toISOString(),
          status: currentUser.status || 'active',
          address: currentUser.address || {}
        });
        setError('');
      }
    } finally {
      setLoading(false);
    }
  };

  // const handleEdit = () => {
  //   navigate(`/employees/edit/${id}`);
  // };

  // const handleDelete = async () => {
  //   if (window.confirm('Are you sure you want to delete this employee?')) {
  //     try {
  //       await employeeService.delete(id);
  //       toast.success('Employee deleted successfully');
  //       navigate('/employees');
  //     } catch (error) {
  //       console.error('Error deleting employee:', error);
  //       toast.error('Failed to delete employee');
  //     }
  //   }
  // };

  const handleBack = () => {
    if (isOwnProfile) {
      navigate('/dashboard');
    } else {
      navigate('/employees');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading employee details...</p>
        </div>
      </div>
    );
  }

  if (error && !employee) {
    return (
      <div className="p-6">
        <Card>
          <div className="text-center py-12">
            <XCircleIcon className="w-16 h-16 text-red-500 mx-auto" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">Error</h3>
            <p className="mt-2 text-gray-600">{error}</p>
            <Button
              onClick={handleBack}
              variant="primary"
              className="mt-6"
            >
              <ArrowLeftIcon className="w-4 h-4 mr-2" />
              {isOwnProfile ? 'Back to Dashboard' : 'Back to Employee List'}
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="p-6">
        <Card>
          <div className="text-center py-12">
            <UserCircleIcon className="w-16 h-16 text-gray-400 mx-auto" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">
              {isOwnProfile ? 'Profile not found' : 'Employee not found'}
            </h3>
            <p className="mt-2 text-gray-600">
              {isOwnProfile 
                ? 'Unable to load your profile. Please try again.' 
                : 'The requested employee does not exist.'
              }
            </p>
            <Button
              onClick={handleBack}
              variant="primary"
              className="mt-6"
            >
              <ArrowLeftIcon className="w-4 h-4 mr-2" />
              {isOwnProfile ? 'Back to Dashboard' : 'Back to Employee List'}
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // Determine permissions
 
  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Button
            onClick={handleBack}
            variant="outline"
            size="sm"
          >
            <ArrowLeftIcon className="w-4 h-4 mr-2" />
            {isOwnProfile ? 'Dashboard' : 'Back to List'}
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">
            {isOwnProfile ? 'My Profile' : 'Employee Details'}
          </h1>
        </div>
        
        
         
      </div>

      {/* Employee Details Card */}
      <Card className="mb-6">
        <div className="p-6">
          {/* Profile Header */}
          <div className="flex items-start space-x-6 mb-8">
            <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center">
              <UserCircleIcon className="w-16 h-16 text-blue-600" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900">
                {employee.firstName || employee.name?.split(' ')[0]} {employee.lastName || employee.name?.split(' ')[1]}
                {isOwnProfile && (
                  <span className="ml-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    You
                  </span>
                )}
              </h2>
              <p className="text-gray-600 mb-2">{employee.position}</p>
              
              <div className="flex items-center space-x-4">
                {employee.department && (
                  <div className="flex items-center space-x-2">
                    <BuildingOfficeIcon className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-700">{employee.department}</span>
                  </div>
                )}
                <div className="flex items-center space-x-2">
                  {employee.status === 'active' ? (
                    <CheckCircleIcon className="w-5 h-5 text-green-500" />
                  ) : employee.status === 'inactive' ? (
                    <XCircleIcon className="w-5 h-5 text-red-500" />
                  ) : null}
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    employee.status === 'active'
                      ? 'bg-green-100 text-green-800'
                      : employee.status === 'inactive'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {employee.status || 'N/A'}
                  </span>
                </div>
                {employee.role && !isOwnProfile && (
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      employee.role === 'admin'
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {employee.role.charAt(0).toUpperCase() + employee.role.slice(1)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Personal Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
              <div className="space-y-4">
                <DetailItem
                  icon={EnvelopeIcon}
                  label="Email"
                  value={employee.email}
                />
                {employee.phone && (
                  <DetailItem
                    icon={PhoneIcon}
                    label="Phone"
                    value={employee.phone}
                  />
                )}
                {employee.dateOfJoining && (
                  <DetailItem
                    icon={CalendarIcon}
                    label="Date of Joining"
                    value={new Date(employee.dateOfJoining).toLocaleDateString()}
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
                  value={employee.position || 'N/A'}
                />
                {employee.department && (
                  <DetailItem
                    icon={BuildingOfficeIcon}
                    label="Department"
                    value={employee.department}
                  />
                )}
                {employee.salary && (
                  <DetailItem
                    icon={CurrencyDollarIcon}
                    label="Salary"
                    value={`₹${employee.salary.toLocaleString()}`}
                  />
                )}
              </div>
            </div>

            {/* Address Information */}
            {employee.address && Object.keys(employee.address).length > 0 && (
              <div className="md:col-span-2">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Address</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-start space-x-3">
                    <MapPinIcon className="w-5 h-5 text-gray-400 mt-1" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1">
                      {employee.address.street && (
                        <div>
                          <p className="text-sm text-gray-500">Street</p>
                          <p className="font-medium">{employee.address.street}</p>
                        </div>
                      )}
                      {employee.address.city && (
                        <div>
                          <p className="text-sm text-gray-500">City</p>
                          <p className="font-medium">{employee.address.city}</p>
                        </div>
                      )}
                      {employee.address.state && (
                        <div>
                          <p className="text-sm text-gray-500">State</p>
                          <p className="font-medium">{employee.address.state}</p>
                        </div>
                      )}
                      {employee.address.zipCode && (
                        <div>
                          <p className="text-sm text-gray-500">Zip Code</p>
                          <p className="font-medium">{employee.address.zipCode}</p>
                        </div>
                      )}
                      {employee.address.country && (
                        <div className="md:col-span-2">
                          <p className="text-sm text-gray-500">Country</p>
                          <p className="font-medium">{employee.address.country}</p>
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
                value={employee._id || employee.id || 'N/A'}
              />
              {employee.createdAt && (
                <InfoBox
                  label="Member Since"
                  value={new Date(employee.createdAt).toLocaleDateString()}
                />
              )}
              {employee.updatedAt && (
                <InfoBox
                  label="Last Updated"
                  value={new Date(employee.updatedAt).toLocaleDateString()}
                />
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Note for users */}
      {!isAdmin && !isOwnProfile && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-blue-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <p className="text-sm text-blue-700">
              You have read-only access to this employee information. Contact an administrator for any changes.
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
    <p className="font-medium text-gray-900">{value}</p>
  </div>
);

export default EmployeeDetails;
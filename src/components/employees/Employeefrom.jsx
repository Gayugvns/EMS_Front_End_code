import React, { useState, useCallback, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom' // Add this import
import { createEmployee, updateEmployee } from '../../store/slices/employeeSlice'
import Input from '../common/Input'
import Button from '../common/Button'
import FileUpload from '../common/FileUpload'

// Validation schema
const employeeSchema = yup.object().shape({
  firstName: yup
    .string()
    .required('First name is required')
    .min(2, 'First name must be at least 2 characters'),
  lastName: yup
    .string()
    .nullable()
    .default(''),
  email: yup
    .string()
    .email('Invalid email')
    .required('Email is required'),
  phone: yup
    .string()
    .matches(/^[0-9+\-\s]+$/, 'Invalid phone number')
    .required('Phone is required'),
  position: yup
    .string()
    .required('Position is required'),
  department: yup
    .string()
    .required('Department is required'),
  salary: yup
    .number()
    .typeError('Salary must be a number')
    .positive('Salary must be positive')
    .required('Salary is required'),
  status: yup
    .string()
    .oneOf(['active', 'inactive', 'on_leave'])
    .required('Status is required'),
  dateOfJoining: yup
    .date()
    .typeError('Date of joining is required')
    .max(new Date(), 'Date of joining cannot be in the future')
    .required('Date of joining is required'),
  street: yup.string().nullable().default(''),
  city: yup.string().nullable().default(''),
  state: yup.string().nullable().default(''),
  zipCode: yup.string().nullable().default(''),
  country: yup.string().nullable().default(''),
})

const formatDateForInput = (isoDate) => {
  if (!isoDate) return ''
  try {
    return isoDate.split('T')[0]
  } catch {
    return ''
  }
}

const EmployeeForm = React.memo(({ employee, onSuccess, onCancel }) => {
  const dispatch = useDispatch()
  const navigate = useNavigate() // Add this hook
  const [profileImage, setProfileImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(employee?.profileImage || null)
  const [isSubmittingForm, setIsSubmittingForm] = useState(false) // Local loading state

  // Default values
  const defaultValues = employee
    ? {
        firstName: employee.firstName || employee.name?.split(' ')[0] || '',
        lastName:
          employee.lastName ||
          (employee.name ? employee.name.split(' ').slice(1).join(' ') : ''),
        email: employee.email || '',
        phone: employee.phone || '',
        position: employee.position || '',
        department: employee.department || '',
        salary: employee.salary || '',
        status: employee.status || 'active',
        dateOfJoining: formatDateForInput(employee.dateOfJoining),
        street: employee.address?.street || '',
        city: employee.address?.city || '',
        state: employee.address?.state || '',
        zipCode: employee.address?.zipCode || '',
        country: employee.address?.country || '',
      }
    : {
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        position: '',
        department: '',
        salary: '',
        status: 'active',
        dateOfJoining: '',
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: '',
      }

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(employeeSchema),
    defaultValues,
  })

  // Reset form when employee changes
  useEffect(() => {
    if (employee) {
      const updatedDefaults = {
        firstName: employee.firstName || employee.name?.split(' ')[0] || '',
        lastName:
          employee.lastName ||
          (employee.name ? employee.name.split(' ').slice(1).join(' ') : ''),
        email: employee.email || '',
        phone: employee.phone || '',
        position: employee.position || '',
        department: employee.department || '',
        salary: employee.salary || '',
        status: employee.status || 'active',
        dateOfJoining: formatDateForInput(employee.dateOfJoining),
        street: employee.address?.street || '',
        city: employee.address?.city || '',
        state: employee.address?.state || '',
        zipCode: employee.address?.zipCode || '',
        country: employee.address?.country || '',
      }
      reset(updatedDefaults)
      setImagePreview(employee.profileImage || null)
    } else {
      reset(defaultValues)
      setImagePreview(null)
    }
  }, [employee, reset])

  const handleImageChange = useCallback((file) => {
    setProfileImage(file)

    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    } else {
      setImagePreview(null)
    }
  }, [])

const onSubmit = useCallback(
  async (data) => {
    try {
      setIsSubmittingForm(true)

      // Build payload
      const payload = {
        firstName: data.firstName.trim(),
        lastName: (data.lastName || '').trim(),
        email: data.email,
        phone: data.phone,
        department: data.department,
        position: data.position,
        salary: Number(data.salary),
        status: data.status,
        dateOfJoining: new Date(data.dateOfJoining).toISOString(),
        address: {
          street: data.street || '',
          city: data.city || '',
          state: data.state || '',
          zipCode: data.zipCode || '',
          country: data.country || '',
        },
      }

      // Add profile image if available
      if (profileImage && imagePreview) {
        payload.profileImage = imagePreview
      }

      if (employee) {
        // Update existing employee
        await dispatch(
          updateEmployee({ id: employee._id, data: payload })
        ).unwrap()
      } else {
        // Create new employee
        await dispatch(createEmployee(payload)).unwrap()
      }

      // Call onSuccess callback (will close modal and refresh data)
      if (onSuccess) {
        onSuccess()
      }
      
    } catch (error) {
      console.error('Form submission error:', error)
      // Error is handled by Redux slice
    } finally {
      setIsSubmittingForm(false)
    }
  },
  [dispatch, employee, profileImage, imagePreview, onSuccess] // Removed navigate
)

  const departments = ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance', 'Operations']
  const positions = [
    'Software Engineer',
    'Senior Engineer',
    'Team Lead',
    'Manager',
    'Director',
    'VP',
  ]

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Profile Image Upload */}
      <div className="flex flex-col items-center py-6">
        <div className="relative">
          <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg">
            {imagePreview ? (
              <img
                src={imagePreview}
                alt="Profile preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-blue-100 flex items-center justify-center">
                <span className="text-blue-600 text-4xl font-bold">
                  {employee?.firstName?.charAt(0) || 'E'}
                </span>
              </div>
            )}
          </div>
          <FileUpload
            onFileSelect={handleImageChange}
            accept="image/*"
            className="absolute bottom-0 right-0"
            buttonText="Change"
            buttonSize="sm"
            disabled={isSubmittingForm}
          />
        </div>
        <p className="mt-2 text-sm text-gray-500">
          Upload profile picture (Optional)
        </p>
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-6">
        <Input
          label="First Name"
          type="text"
          {...register('firstName')}
          error={errors.firstName?.message}
          placeholder="John"
          required
          disabled={isSubmittingForm}
        />
        <Input
          label="Last Name"
          type="text"
          {...register('lastName')}
          error={errors.lastName?.message}
          placeholder="Doe"
          disabled={isSubmittingForm}
        />
        <Input
          label="Email Address"
          type="email"
          {...register('email')}
          error={errors.email?.message}
          placeholder="john@example.com"
          required
          disabled={isSubmittingForm}
        />
        <Input
          label="Phone Number"
          type="tel"
          {...register('phone')}
          error={errors.phone?.message}
          placeholder="+1 234 567 8900"
          required
          disabled={isSubmittingForm}
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Position
          </label>
          <select
            {...register('position')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            disabled={isSubmittingForm}
          >
            <option value="">Select Position</option>
            {positions.map((pos) => (
              <option key={pos} value={pos}>
                {pos}
              </option>
            ))}
          </select>
          {errors.position && (
            <p className="mt-1 text-sm text-red-600">
              {errors.position.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Department
          </label>
          <select
            {...register('department')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            disabled={isSubmittingForm}
          >
            <option value="">Select Department</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
          {errors.department && (
            <p className="mt-1 text-sm text-red-600">
              {errors.department.message}
            </p>
          )}
        </div>

        <Input
          label="Salary "
          type="number"
          {...register('salary')}
          error={errors.salary?.message}
          placeholder="50000"
          min="0"
          step="1000"
          required
          disabled={isSubmittingForm}
        />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Status
          </label>
          <select
            {...register('status')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            disabled={isSubmittingForm}
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          {errors.status && (
            <p className="mt-1 text-sm text-red-600">
              {errors.status.message}
            </p>
          )}
        </div>
        <Input
          label="Date of Joining"
          type="date"
          {...register('dateOfJoining')}
          error={errors.dateOfJoining?.message}
          required
          disabled={isSubmittingForm}
        />
      </div>

      {/* Address Section */}
      <div className="mt-6 border-t border-gray-200 pt-6">
        <h3 className="px-6 text-sm font-semibold text-gray-700 mb-4">
          Address (Optional)
        </h3>
        <div className="px-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input
            label="Street"
            type="text"
            {...register('street')}
            error={errors.street?.message}
            placeholder="123 Main St"
            disabled={isSubmittingForm}
          />
          <Input
            label="City"
            type="text"
            {...register('city')}
            error={errors.city?.message}
            placeholder="New York"
            disabled={isSubmittingForm}
          />
          <Input
            label="State"
            type="text"
            {...register('state')}
            error={errors.state?.message}
            placeholder="NY"
            disabled={isSubmittingForm}
          />
          <Input
            label="Zip Code"
            type="text"
            {...register('zipCode')}
            error={errors.zipCode?.message}
            placeholder="10001"
            disabled={isSubmittingForm}
          />
          <Input
            label="Country"
            type="text"
            {...register('country')}
            error={errors.country?.message}
            placeholder="USA"
            disabled={isSubmittingForm}
          />
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200 px-6 mb-6 mt-6">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isSubmittingForm}
        >
          Cancel
        </Button>
        <Button type="submit" variant="primary" loading={isSubmittingForm}>
          {employee ? 'Update Employee' : 'Create Employee'}
        </Button>
      </div>
    </form>
  )
})

export default EmployeeForm
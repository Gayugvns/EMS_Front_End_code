import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { authService } from '../services/authService'
import Input from '../components/common/Input'
import Button from '../components/common/Button'
import Card from '../components/common/Card'

const registerSchema = yup.object().shape({
  name: yup.string()
    .required('Name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name cannot exceed 50 characters'),
  email: yup.string()
    .email('Please enter a valid email address')
    .required('Email is required'),
  password: yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
  confirmPassword: yup.string()
    .oneOf([yup.ref('password'), null], 'Passwords must match')
    .required('Please confirm your password'),
  role: yup.string()
    .oneOf(['admin', 'user'], 'Please select a valid role')
    .default('user')
})

const Register = () => {
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors,  },
    reset
  } = useForm({
    resolver: yupResolver(registerSchema),
    defaultValues: {
      role: 'user'
    }
  })

  const onSubmit = async (formData) => {
    try {
      setIsLoading(true)
      setError('')

      // Prepare payload - remove confirmPassword and ensure role is lowercase
      const {  ...userData } = formData
      userData.role = userData.role.toLowerCase()

      console.log('📤 Sending registration data:', userData)

      // Call authService.register
      const result = await authService.register(userData)

      console.log('✅ Registration successful:', result)

      if (result.success) {
        // Reset form
        reset()
        
        // Navigate to login page with success message
        navigate('/login', {
          replace: true,
          state: {
            message: result.message || 'Registration successful! Please login with your credentials.',
            type: 'success',
            email: userData.email // Pass email for auto-fill if needed
          }
        })
      }
    } catch (err) {
      console.error('❌ Registration error:', err)
      setError(err.message || 'Registration failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl">
        <div className="p-8">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-white text-2xl font-bold">EMS</span>
            </div>
          </div>

          {/* Title */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Create Account</h1>
            <p className="text-gray-600 mt-2">Join Employee Management System</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600 text-center font-medium">
                {error}
              </p>
            </div>
          )}

          {/* Register Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Input
              label="Full Name"
              type="text"
              {...register('name')}
              error={errors.name?.message}
              placeholder="Enter your full name"
              required
              autoFocus
              disabled={isLoading}
            />

            <Input
              label="Email Address"
              type="email"
              {...register('email')}
              error={errors.email?.message}
              placeholder="Enter your email address"
              required
              disabled={isLoading}
            />

            <Input
              label="Password"
              type="password"
              {...register('password')}
              error={errors.password?.message}
              placeholder="Enter your password"
              required
              disabled={isLoading}
            />

            <Input
              label="Confirm Password"
              type="password"
              {...register('confirmPassword')}
              error={errors.confirmPassword?.message}
              placeholder="Confirm your password"
              required
              disabled={isLoading}
            />

            {/* Role Selection */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Role <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-4">
                <label className="relative flex flex-col p-4 border border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50">
                  <input
                    type="radio"
                    value="user"
                    {...register('role')}
                    className="sr-only"
                    disabled={isLoading}
                  />
                  <div className="flex items-center mb-2">
                    <div className="w-4 h-4 border border-gray-300 rounded-full mr-2 flex items-center justify-center">
                      <div className="w-2 h-2 bg-blue-500 rounded-full hidden peer-checked:block"></div>
                    </div>
                    <span className="font-medium text-gray-900">User</span>
                  </div>
                  <span className="text-xs text-gray-500 ml-6">Regular user access</span>
                </label>
                
                <label className="relative flex flex-col p-4 border border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50">
                  <input
                    type="radio"
                    value="admin"
                    {...register('role')}
                    className="sr-only"
                    disabled={isLoading}
                  />
                  <div className="flex items-center mb-2">
                    <div className="w-4 h-4 border border-gray-300 rounded-full mr-2 flex items-center justify-center">
                      <div className="w-2 h-2 bg-blue-500 rounded-full hidden peer-checked:block"></div>
                    </div>
                    <span className="font-medium text-gray-900">Admin</span>
                  </div>
                  <span className="text-xs text-gray-500 ml-6">Full system access</span>
                </label>
              </div>
              {errors.role?.message && (
                <p className="mt-1 text-sm text-red-600">{errors.role?.message}</p>
              )}
            </div>

            <div className="flex items-start">
              <input
                type="checkbox"
                id="terms"
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-1"
                required
                disabled={isLoading}
              />
              <label htmlFor="terms" className="ml-2 block text-sm text-gray-700">
                I agree to the{' '}
                <Link to="/terms" className="text-blue-600 hover:text-blue-500 font-medium">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="text-blue-600 hover:text-blue-500 font-medium">
                  Privacy Policy
                </Link>
              </label>
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full py-3"
              loading={isLoading}
              disabled={isLoading}
            >
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>

          {/* Login Link */}
          <div className="mt-8 pt-6 border-t border-gray-200 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-medium text-blue-600 hover:text-blue-500 transition-colors"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default Register
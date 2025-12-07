import React, { useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { useAuth } from '../hooks/useAuth'
import Input from '../components/common/Input'
import Button from '../components/common/Button'
import Card from '../components/common/Card'

const loginSchema = yup.object().shape({
  email: yup.string().email('Invalid email').required('Email is required'),
  password: yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
})

const Login = () => {
  const navigate = useNavigate()
  const { login, isLoading } = useAuth()
  const [loginError, setLoginError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(loginSchema),
  })

// In Login.js - onSubmit function
const onSubmit = useCallback(async (data) => {
  try {
    setLoginError('')
    console.log('=== LOGIN PROCESS START ===')
    console.log('📝 Email:', data.email)
    
    // Clear old data first
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    
    // Call login function
    console.log('🔄 Calling login()...')
    const result = await login(data.email, data.password)
    console.log('✅ login() returned:', result)
    
    if (result.success && result.user) {
      console.log('🎉 Login successful!')
      console.log('👤 User data:', result.user)
      console.log('🔑 Token:', result.token ? 'Present' : 'Missing')
      console.log('🏆 Role:', result.user.role)
      
      // Verify localStorage
      const storedToken = localStorage.getItem('token')
      const storedUser = localStorage.getItem('user')
      console.log('📦 localStorage verification:')
      console.log('  Token stored:', storedToken ? 'Yes' : 'No')
      console.log('  User stored:', storedUser ? JSON.parse(storedUser) : 'No')
      
      // Navigate based on role
      if (result.user.role === 'admin') {
        console.log('🚀 ADMIN: Navigating to /dashboard')
        navigate('/dashboard', { replace: true })
      } else {
        console.log('🚀 USER: Navigating to /employees')
        navigate('/employees', { replace: true })
      }
    } else {
      console.error('❌ Login failed:', result.error || result.message)
      setLoginError(result.error || result.message || 'Login failed')
    }
  } catch (error) {
    console.error('🔥 Login error caught:', error)
    setLoginError(error.message || 'An error occurred')
  }
}, [login, navigate])   

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-gray-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <div className="p-8">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <div className="w-16 h-16 bg-linear-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-white text-2xl font-bold">EMS</span>
            </div>
          </div>

          {/* Title */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Welcome !</h1>
            <p className="text-gray-600 mt-2">Sign in to your account</p>
          </div>

          {/* Error Message */}
          {loginError && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600 text-center">
                {loginError}
              </p>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Input
              label="Email Address"
              type="email"
              {...register('email')}
              error={errors.email?.message}
              placeholder="you@example.com"
              required
              autoFocus
            />

            <Input
              label="Password"
              type="password"
              {...register('password')}
              error={errors.password?.message}
              placeholder="••••••••"
              required
            />

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="remember"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="remember" className="ml-2 block text-sm text-gray-700">
                  Remember me
                </label>
              </div>
              <Link
                to="/register"
                className="text-sm font-medium text-blue-600 hover:text-blue-500"
              >New Registration
              </Link>
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              loading={isLoading || isSubmitting}
            >
              Sign In
            </Button>
          </form>

          {/* Demo Credentials */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center">
              Demo Admin: admin@example.com / password
            </p>
            <p className="text-xs text-gray-500 text-center mt-1">
              Demo User: user@example.com / password
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default Login
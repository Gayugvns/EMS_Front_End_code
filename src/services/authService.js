// src/services/authService.js
import { post } from './api'

export const authService = {
  login: async (email, password) => {
    const response = await post('/auth/login', { email, password })
    console.log('🔎 authService.login raw response:', response)

    if (response.success && response.data?.token && response.data?.user) {
      const { token, user } = response.data

      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))

      return {
        success: true,
        token,
        user,
      }
    }

    throw new Error(response.error || response.message || 'Invalid response format')
  },

  register: async (userData) => {
    const response = await post('/auth/register', userData)
    console.log('🔎 authService.register raw response:', response)
    
    if (response.success) {
      return {
        success: true,
        data: response.data,
        message: response.message || 'Registration successful'
      }
    }
    
    throw new Error(response.error || response.message || 'Registration failed')
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('user')
    return userStr ? JSON.parse(userStr) : null
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token')
  },

  isAdmin: () => {
    const user = authService.getCurrentUser()
    return user?.role === 'admin'
  }
}
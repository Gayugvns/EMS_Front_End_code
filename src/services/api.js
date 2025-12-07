// src/services/api.js
import axios from 'axios'
import { toast } from 'react-hot-toast'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor - add token to all requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    toast.error('Network error occurred')
    return Promise.reject(error)
  }
)

api.interceptors.response.use(
  (response) => {
    const url = response.config.url

    // optional toast for non-auth, non-GET
    if (
      response.config.method !== 'get' &&
      !url?.includes('/auth/login') &&
      !url?.includes('/auth/register') &&
      response.data?.message
    ) {
      toast.success(response.data.message)
    }

    console.log('📦 API FINAL RESPONSE DATA:', response.data)

    // ✅ ALWAYS return JSON body
    return response.data
  },
  (error) => {
    const message =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      'Something went wrong'

    toast.error(message)
    return Promise.reject(error)
  }
)

export const get = (url, config = {}) => api.get(url, config)
export const post = (url, data, config = {}) => api.post(url, data, config)
export const put = (url, data, config = {}) => api.put(url, data, config)
export const del = (url, config = {}) => api.delete(url, config)
export default api
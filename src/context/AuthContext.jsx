// src/contexts/AuthContext.jsx
import React, { createContext, useReducer, useCallback, useMemo } from 'react'
import { toast } from 'react-hot-toast'
import { authService } from '../services/authService'

// Create context but don't export it
const AuthContext = createContext()

const initialState = {
  user: authService.getCurrentUser(),
  token: localStorage.getItem('token'),
  isLoading: false,
  error: null,
}

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN_REQUEST':
      return { ...state, isLoading: true, error: null }
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        isLoading: false,
        user: action.payload.user,
        token: action.payload.token,
        error: null,
      }
    case 'LOGIN_FAILURE':
      return { ...state, isLoading: false, error: action.payload }
    case 'LOGOUT':
      return { ...state, user: null, token: null, error: null }
    case 'CLEAR_ERROR':
      return { ...state, error: null }
    default:
      return state
  }
}

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState)

// In AuthContext.jsx - update the login function in useAuth:
const login = useCallback(async (email, password) => {
  try {
    dispatch({ type: 'LOGIN_REQUEST' })
    
    const result = await authService.login(email, password)
    console.log('AuthContext: authService.login result:', result)
    
    dispatch({ 
      type: 'LOGIN_SUCCESS', 
      payload: {
        user: result.user,   // ✅ now exists
        token: result.token, // ✅ now exists
      }
    })
    
    toast.success('Login successful!')
    
    return result  // { success, user, token }
    
  } catch (error) {
    dispatch({ type: 'LOGIN_FAILURE', payload: error.message })
    toast.error(error.message || 'Login failed')
    return { success: false, error: error.message }
  }
}, [])


  const logout = useCallback(() => {
    authService.logout()
    dispatch({ type: 'LOGOUT' })
    toast.success('Logged out successfully')
  }, [])

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' })
  }, [])

const value = useMemo(() => ({
  ...state,
  login,
  logout,
  clearError,
  isAuthenticated: !!state.token,
  isAdmin: state.user?.role === 'admin',
  userRole: state.user?.role,
  hasAccess: (requiredRole) => {
    if (requiredRole === 'admin') return state.user?.role === 'admin'
    return true
  }
}), [state, login, logout, clearError])



  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Export the context only (optional, for useAuth.js)
export { AuthContext }
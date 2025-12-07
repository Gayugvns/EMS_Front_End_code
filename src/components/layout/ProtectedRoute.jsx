import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

const ProtectedRoute = ({ children, adminOnly = false, userOnly = false }) => {
  const { isAuthenticated, isAdmin, isUser } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Check admin-only routes
  if (adminOnly && !isAdmin) {
    return <Navigate to="/login" replace />
  }

  // Check user-only routes (if needed)
  if (userOnly && !isUser) {
    return <Navigate to="/login" replace />
  }

  return children
}

export default ProtectedRoute
import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-soft">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-green-light border-t-transparent rounded-full animate-spin"></div>
          <p className="text-text-muted text-sm animate-pulse">Loading auth session...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    // Redirect them to the /admin/login page, but save the current location they were trying to go to
    return <Navigate to="/admin/login" state={{ from: location }} replace />
  }

  return children
}

export default ProtectedRoute

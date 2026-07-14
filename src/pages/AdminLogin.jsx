import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { AlertCircle, Lock } from 'lucide-react'

export const AdminLogin = () => {
  const { user, signIn, loading: authLoading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const navigate = useNavigate()
  const location = useLocation()

  // Redirect if already logged in
  useEffect(() => {
    if (user && !authLoading) {
      const from = location.state?.from?.pathname || '/admin'
      navigate(from, { replace: true })
    }
  }, [user, authLoading, navigate, location])

  const handleSignIn = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (!email.trim() || !password.trim()) {
        throw new Error('Please enter both email and password.')
      }

      await signIn(email, password)
      
      const from = location.state?.from?.pathname || '/admin'
      navigate(from, { replace: true })
    } catch (err) {
      console.error('Sign in error:', err)
      setError(err.message || 'Authentication failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-soft px-6">
      <div className="max-w-sm w-full flex flex-col items-center">
        
        {/* Brand Header */}
        <div className="text-center mb-8">
          <Link to="/" className="text-3xl font-bold tracking-tight Poppins text-green-deep">
            Southy Spaces
          </Link>
          <p className="text-text-muted text-xs uppercase tracking-widest font-semibold mt-2.5">
            Admin Panel
          </p>
        </div>

        {/* Clean Login Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100 w-full animate-fade-in">
          
          <div className="flex items-center justify-center bg-green-50 text-green-deep w-12 h-12 rounded-xl mb-6 mx-auto">
            <Lock className="w-5 h-5" />
          </div>

          <form onSubmit={handleSignIn} className="space-y-5">
            
            {/* Error Alert */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-xs flex items-start gap-2 animate-fade-in">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Email Input */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@southyspaces.com"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-text-dark focus:border-green-light focus:bg-white focus:ring-1 focus:ring-green-light outline-none"
              />
            </div>

            {/* Password Input */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                Password
              </label>
              <input
                type="password"
                id="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-text-dark focus:border-green-light focus:bg-white focus:ring-1 focus:ring-green-light outline-none"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-deep hover:bg-green-mid text-white font-semibold rounded-xl py-3 text-sm flex items-center justify-center gap-2 shadow-md transition-all duration-300 disabled:opacity-50 hover:scale-[1.01] mt-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>
        </div>

        {/* Back Link */}
        <Link
          to="/"
          className="text-xs text-text-muted hover:text-green-deep font-semibold mt-6 underline decoration-2 underline-offset-4"
        >
          Return to Homepage
        </Link>
      </div>
    </div>
  )
}

export default AdminLogin

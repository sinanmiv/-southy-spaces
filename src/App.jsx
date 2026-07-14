import React, { lazy, Suspense } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import Footer from './components/Footer'

// Public Pages
import Home from './pages/Home'
import Listings from './pages/Listings'
import PropertyDetail from './pages/PropertyDetail'

// Lazy-loaded Admin Pages
const AdminLogin = lazy(() => import('./pages/AdminLogin'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const AddEditProperty = lazy(() => import('./pages/AddEditProperty'))

// Layout Wrapper to Conditionally Render Navbar & Footer
const Layout = ({ children }) => {
  const location = useLocation()
  const isAdminRoute = location.pathname.startsWith('/admin')

  return (
    <div className="flex flex-col min-h-screen">
      {!isAdminRoute && <Navbar />}
      <main className="flex-grow">{children}</main>
      {!isAdminRoute && <Footer />}
    </div>
  )
}

// Fallback spinner for lazy loading
const LoaderFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-bg-soft">
    <div className="flex flex-col items-center gap-3">
      <div className="w-12 h-12 border-4 border-green-light border-t-transparent rounded-full animate-spin"></div>
      <p className="text-text-muted text-sm animate-pulse font-light">Loading Admin Panel...</p>
    </div>
  </div>
)

function App() {
  return (
    <AuthProvider>
      <Router>
        <Layout>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/listings" element={<Listings />} />
            <Route path="/property/:id" element={<PropertyDetail />} />

            {/* Admin Routes with Suspense */}
            <Route
              path="/admin/login"
              element={
                <Suspense fallback={<LoaderFallback />}>
                  <AdminLogin />
                </Suspense>
              }
            />
            
            <Route
              path="/admin"
              element={
                <Suspense fallback={<LoaderFallback />}>
                  <ProtectedRoute>
                    <AdminDashboard />
                  </ProtectedRoute>
                </Suspense>
              }
            />

            <Route
              path="/admin/property/add"
              element={
                <Suspense fallback={<LoaderFallback />}>
                  <ProtectedRoute>
                    <AddEditProperty />
                  </ProtectedRoute>
                </Suspense>
              }
            />

            <Route
              path="/admin/property/edit/:id"
              element={
                <Suspense fallback={<LoaderFallback />}>
                  <ProtectedRoute>
                    <AddEditProperty />
                  </ProtectedRoute>
                </Suspense>
              }
            />

            {/* Catch-all Fallback Redirect */}
            <Route path="*" element={<Home />} />
          </Routes>
        </Layout>
      </Router>
    </AuthProvider>
  )
}

export default App

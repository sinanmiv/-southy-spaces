import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getProperties, deleteProperty, togglePropertyStatus, togglePropertyFeatured } from '../lib/properties'
import { getLeads } from '../lib/leads'
import { supabase } from '../lib/supabase'
import {
  LogOut,
  Plus,
  Home as HomeIcon,
  CheckCircle,
  Star,
  Users,
  Edit2,
  Trash2,
  ListFilter,
  Phone,
  FileText,
  MapPin
} from 'lucide-react'

export const AdminDashboard = () => {
  const { signOut } = useAuth()
  const navigate = useNavigate()

  const [properties, setProperties] = useState([])
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  // Dashboard Stats
  const [stats, setStats] = useState({
    total: 0,
    available: 0,
    featured: 0,
    totalLeads: 0,
  })

  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      // 1. Fetch properties
      const propsData = await getProperties()
      setProperties(propsData)

      // 2. Fetch leads
      const leadsData = await getLeads(20)
      setLeads(leadsData)

      // 3. Calculate statistics
      const total = propsData.length
      const available = propsData.filter((p) => p.status === 'available').length
      const featured = propsData.filter((p) => p.is_featured).length
      const totalLeads = leadsData.length // Wait, let's query the database count for leads to get accurate stats
      
      const { count: leadsCount, error: countErr } = await supabase
        .from('leads')
        .select('*', { count: 'exact', head: true })
      
      setStats({
        total,
        available,
        featured,
        totalLeads: countErr ? leadsData.length : (leadsCount || 0),
      })

    } catch (err) {
      console.error('Error fetching dashboard data:', err)
      setError('Failed to load dashboard data. Please reload the page.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleSignOut = async () => {
    try {
      await signOut()
      navigate('/admin/login')
    } catch (err) {
      console.error('Sign out error:', err)
    }
  }

  // Quick action: Toggle Status
  const handleToggleStatus = async (id, currentStatus) => {
    try {
      const updated = await togglePropertyStatus(id, currentStatus)
      // Update local state
      setProperties((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status: updated.status } : p))
      )
      // Update stats
      setStats((prev) => ({
        ...prev,
        available: updated.status === 'available' ? prev.available + 1 : prev.available - 1,
      }))
    } catch (err) {
      alert('Failed to update property status.')
    }
  }

  // Quick action: Toggle Featured
  const handleToggleFeatured = async (id, currentFeatured) => {
    try {
      const updated = await togglePropertyFeatured(id, currentFeatured)
      // Update local state
      setProperties((prev) =>
        prev.map((p) => (p.id === id ? { ...p, is_featured: updated.is_featured } : p))
      )
      // Update stats
      setStats((prev) => ({
        ...prev,
        featured: updated.is_featured ? prev.featured + 1 : prev.featured - 1,
      }))
    } catch (err) {
      alert('Failed to update featured flag.')
    }
  }

  // Delete property
  const handleDelete = async (id, title, imageUrls) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      try {
        await deleteProperty(id)
        
        // Optional: Also delete corresponding images from storage bucket
        if (imageUrls && imageUrls.length > 0) {
          for (const url of imageUrls) {
            try {
              if (url.includes('property-images')) {
                // Extract filename/path from public URL
                const pathParts = url.split('/property-images/')
                if (pathParts.length > 1) {
                  const storagePath = decodeURIComponent(pathParts[1])
                  await supabase.storage.from('property-images').remove([storagePath])
                }
              }
            } catch (storageErr) {
              console.warn('Failed to delete storage file:', url, storageErr)
            }
          }
        }

        setProperties((prev) => prev.filter((p) => p.id !== id))
        // Refresh counts
        loadData()
      } catch (err) {
        alert('Failed to delete property. Check permissions.')
      }
    }
  }

  return (
    <div className="w-full min-h-screen bg-bg-soft">
      {/* Top Navbar */}
      <nav className="bg-white border-b border-gray-100 shadow-sm fixed top-0 w-full z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-xl font-bold tracking-tight Poppins text-green-deep">
              Southy Spaces Admin
            </span>
          </Link>

          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 border border-gray-200 hover:border-red-200 hover:text-red-600 rounded-xl px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-6 pt-24 pb-20">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 text-sm">
            {error}
          </div>
        )}

        {/* STATS ROW */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
          {/* Card 1: Total Properties */}
          <div className="bg-white p-5 rounded-2xl shadow-xs border border-gray-100 flex items-center gap-4">
            <div className="bg-green-50 text-green-deep p-3 rounded-xl">
              <HomeIcon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-text-muted font-light uppercase tracking-wider">Total Properties</p>
              <h3 className="text-2xl font-bold text-text-dark mt-1">{loading ? '...' : stats.total}</h3>
            </div>
          </div>

          {/* Card 2: Available */}
          <div className="bg-white p-5 rounded-2xl shadow-xs border border-gray-100 flex items-center gap-4">
            <div className="bg-green-50 text-green-light p-3 rounded-xl">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-text-muted font-light uppercase tracking-wider">Available</p>
              <h3 className="text-2xl font-bold text-text-dark mt-1">{loading ? '...' : stats.available}</h3>
            </div>
          </div>

          {/* Card 3: Featured */}
          <div className="bg-white p-5 rounded-2xl shadow-xs border border-gray-100 flex items-center gap-4">
            <div className="bg-amber-50 text-gold p-3 rounded-xl">
              <Star className="w-6 h-6 fill-gold/20 text-gold" />
            </div>
            <div>
              <p className="text-xs text-text-muted font-light uppercase tracking-wider">Featured</p>
              <h3 className="text-2xl font-bold text-text-dark mt-1">{loading ? '...' : stats.featured}</h3>
            </div>
          </div>

          {/* Card 4: Total Leads */}
          <div className="bg-white p-5 rounded-2xl shadow-xs border border-gray-100 flex items-center gap-4">
            <div className="bg-indigo-50 text-indigo-600 p-3 rounded-xl">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-text-muted font-light uppercase tracking-wider">Total Inquiries</p>
              <h3 className="text-2xl font-bold text-text-dark mt-1">{loading ? '...' : stats.totalLeads}</h3>
            </div>
          </div>
        </div>

        {/* PROPERTIES SECTION */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-10">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-text-dark Poppins">All Properties</h2>
              <p className="text-xs text-text-muted font-light mt-1">Manage and edit your listing catalog.</p>
            </div>

            <Link
              to="/admin/property/add"
              className="bg-green-deep hover:bg-green-mid text-white rounded-xl px-5 py-2.5 text-xs font-semibold uppercase tracking-wider flex items-center gap-2 transition-all hover:scale-[1.02]"
            >
              <Plus className="w-4 h-4" />
              <span>Add New</span>
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3 py-6">
              <div className="h-10 bg-gray-100 rounded-lg animate-pulse"></div>
              <div className="h-12 bg-gray-50 rounded-lg animate-pulse"></div>
              <div className="h-12 bg-gray-50 rounded-lg animate-pulse"></div>
              <div className="h-12 bg-gray-50 rounded-lg animate-pulse"></div>
            </div>
          ) : properties.length > 0 ? (
            /* Desktop Table view */
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-xs text-text-muted uppercase tracking-wider font-semibold bg-gray-50/50">
                    <th className="py-3 px-4 rounded-l-xl">Image</th>
                    <th className="py-3 px-4">Title</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-center">Featured</th>
                    <th className="py-3 px-4 text-right rounded-r-xl">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {properties.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                      {/* Image */}
                      <td className="py-4 px-4">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 border border-gray-100 shrink-0">
                          {p.images && p.images.length > 0 ? (
                            <img src={p.images[0]} alt={p.title} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                              <HomeIcon className="w-5 h-5" />
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Title */}
                      <td className="py-4 px-4 font-semibold text-text-dark">
                        <Link to={`/property/${p.id}`} className="hover:underline line-clamp-1">{p.title}</Link>
                      </td>

                      {/* Location */}
                      <td className="py-4 px-4 text-text-muted font-light">{p.location}</td>

                      {/* Type */}
                      <td className="py-4 px-4 uppercase text-xs font-bold text-text-muted tracking-wider">{p.property_type}</td>

                      {/* Price */}
                      <td className="py-4 px-4 font-bold text-green-deep">{p.price}</td>

                      {/* Status */}
                      <td className="py-4 px-4 text-center">
                        <button
                          onClick={() => handleToggleStatus(p.id, p.status)}
                          className={`text-[10px] uppercase font-bold tracking-wider px-3 py-1 rounded-full border transition-all ${
                            p.status === 'available'
                              ? 'bg-green-50 border-green-200 text-green-light hover:bg-green-100'
                              : 'bg-gray-50 border-gray-200 text-text-muted hover:bg-gray-100'
                          }`}
                        >
                          {p.status}
                        </button>
                      </td>

                      {/* Featured */}
                      <td className="py-4 px-4 text-center">
                        <button
                          onClick={() => handleToggleFeatured(p.id, p.is_featured)}
                          className={`p-1.5 rounded-full hover:bg-gray-100 transition-colors ${
                            p.is_featured ? 'text-gold' : 'text-gray-300'
                          }`}
                          aria-label="Toggle Featured"
                        >
                          <Star className={`w-5 h-5 ${p.is_featured ? 'fill-gold' : ''}`} />
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-2.5">
                          <button
                            onClick={() => navigate(`/admin/property/edit/${p.id}`)}
                            className="p-2 text-gray-500 hover:text-green-deep hover:bg-gray-100 rounded-xl transition-all"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(p.id, p.title, p.images)}
                            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center text-text-muted py-8 font-light">No properties cataloged yet.</p>
          )}
        </section>

        {/* LEADS SECTION */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-text-dark Poppins flex items-center gap-2">
                <FileText className="w-5 h-5 text-green-light shrink-0" />
                <span>Recent Inquiries</span>
              </h2>
              <p className="text-xs text-text-muted font-light mt-1">Showing up to 20 latest client inquiries.</p>
            </div>
          </div>

          {loading ? (
            <div className="space-y-3 py-6">
              <div className="h-10 bg-gray-100 rounded-lg animate-pulse"></div>
              <div className="h-12 bg-gray-50 rounded-lg animate-pulse"></div>
            </div>
          ) : leads.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-xs text-text-muted uppercase tracking-wider font-semibold bg-gray-50/50">
                    <th className="py-3 px-4 rounded-l-xl">Client Name</th>
                    <th className="py-3 px-4">Contact Phone</th>
                    <th className="py-3 px-4">Property Context</th>
                    <th className="py-3 px-4">Message</th>
                    <th className="py-3 px-4 rounded-r-xl text-right">Received Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {leads.map((l) => (
                    <tr key={l.id} className="hover:bg-gray-50/50 transition-colors align-top">
                      {/* Name */}
                      <td className="py-4 px-4 font-semibold text-text-dark">{l.name}</td>

                      {/* Phone */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <a
                          href={`tel:${l.phone}`}
                          className="flex items-center gap-1.5 text-green-light hover:text-green-deep font-semibold"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>{l.phone}</span>
                        </a>
                      </td>

                      {/* Property */}
                      <td className="py-4 px-4 max-w-[200px]">
                        {l.property_id ? (
                          <Link
                            to={`/property/${l.property_id}`}
                            className="text-green-light hover:underline font-medium line-clamp-1"
                          >
                            {l.property_title || 'View Property'}
                          </Link>
                        ) : (
                          <span className="text-text-muted font-light italic">General Inquiry</span>
                        )}
                      </td>

                      {/* Message */}
                      <td className="py-4 px-4 text-text-muted font-light max-w-sm">
                        <p className="line-clamp-2 hover:line-clamp-none transition-all cursor-pointer whitespace-pre-wrap">{l.message || '-'}</p>
                      </td>

                      {/* Date */}
                      <td className="py-4 px-4 text-right text-text-muted font-light text-xs whitespace-nowrap">
                        {new Date(l.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center text-text-muted py-8 font-light">No customer inquiries recorded yet.</p>
          )}
        </section>

      </div>
    </div>
  )
}

export default AdminDashboard

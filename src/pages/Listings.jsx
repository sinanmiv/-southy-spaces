import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getProperties } from '../lib/properties'
import FilterBar from '../components/FilterBar'
import PropertyCard from '../components/PropertyCard'
import { SearchX, Sliders } from 'lucide-react'

export const Listings = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const currentType = searchParams.get('type') || 'all'
  const currentLocation = searchParams.get('location') || 'all'
  const currentBudget = searchParams.get('budget') || 'all'

  useEffect(() => {
    const fetchListings = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await getProperties({
          type: currentType,
          location: currentLocation,
          budget: currentBudget,
        })
        setProperties(data)
      } catch (err) {
        console.error('Error fetching listings:', err)
        setError('Failed to fetch properties. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchListings()
  }, [currentType, currentLocation, currentBudget])

  const clearFilters = (e) => {
    e.preventDefault()
    setSearchParams({})
  }

  // Skeleton placeholders
  const SkeletonLoader = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white rounded-2xl p-4 border border-gray-100 flex flex-col gap-4 animate-pulse"
        >
          <div className="bg-gray-200 aspect-[4/3] rounded-xl w-full" />
          <div className="h-4 bg-gray-200 rounded-md w-3/4" />
          <div className="h-3 bg-gray-200 rounded-md w-1/2" />
          <div className="h-5 bg-gray-200 rounded-md w-1/3" />
          <div className="h-8 bg-gray-200 rounded-xl w-full mt-2" />
        </div>
      ))}
    </div>
  )

  return (
    <div className="w-full min-h-screen bg-bg-soft pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="mb-8 text-center md:text-left">
          <h1 className="text-3xl md:text-4xl font-bold Poppins text-text-dark">
            Find Your Next Space
          </h1>
          <p className="text-text-muted text-sm mt-2 font-light">
            Explore curated listings of plots, villas, and apartments in Trivandrum.
          </p>
        </div>

        {/* Filter Bar */}
        <FilterBar />

        {/* Results Info */}
        <div className="mb-6 flex items-center justify-between">
          {!loading && (
            <p className="text-sm text-text-muted font-light">
              Showing <span className="font-semibold text-text-dark">{properties.length}</span>{' '}
              {properties.length === 1 ? 'property' : 'properties'}
            </p>
          )}
        </div>

        {/* Listings Content */}
        {loading ? (
          <SkeletonLoader />
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center text-red-800">
            <p>{error}</p>
          </div>
        ) : properties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {properties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="bg-white border border-gray-100 rounded-2xl p-16 text-center flex flex-col items-center justify-center max-w-md mx-auto shadow-sm animate-fade-in">
            <div className="bg-gray-50 p-4 rounded-full text-text-muted mb-4">
              <SearchX className="w-10 h-10 stroke-1" />
            </div>
            <h3 className="font-semibold text-text-dark text-lg Poppins">No Properties Found</h3>
            <p className="text-sm text-text-muted font-light mt-2 leading-relaxed">
              We couldn't find any properties matching your current filter criteria. Try adjusting or clearing your filters.
            </p>
            <button
              onClick={clearFilters}
              className="mt-6 bg-green-deep hover:bg-green-mid text-white font-medium text-sm rounded-xl px-6 py-2.5 shadow-sm transition-all duration-300"
            >
              Clear All Filters
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Listings

import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getPropertyById } from '../lib/properties'
import InquiryForm from '../components/InquiryForm'
import { MapPin, Ruler, Home as HomeIcon, Bed, Bath, Share2, Phone, MessageSquare, ChevronRight, Check } from 'lucide-react'

export const PropertyDetail = () => {
  const { id } = useParams()
  const [property, setProperty] = useState(null)
  const [activeImage, setActiveImage] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const fetchProperty = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await getPropertyById(id)
        setProperty(data)
        if (data.images && data.images.length > 0) {
          setActiveImage(data.images[0])
        }
      } catch (err) {
        console.error('Error fetching property details:', err)
        setError('Failed to load property details. It might have been removed or does not exist.')
      } finally {
        setLoading(false)
      }
    }

    fetchProperty()
  }, [id])

  const handleShare = async () => {
    const shareData = {
      title: property?.title || 'Southy Spaces Property',
      text: `Check out this premium property in Trivandrum: ${property?.title}`,
      url: window.location.href,
    }

    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData)
      } catch (err) {
        console.warn('Share cancelled or failed:', err)
      }
    } else {
      // Fallback: Copy Link
      try {
        await navigator.clipboard.writeText(window.location.href)
        setCopied(true)
        setTimeout(() => setCopied(false), 2500)
      } catch (err) {
        console.error('Could not copy text:', err)
      }
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-20 flex items-center justify-center bg-bg-soft">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-green-light border-t-transparent rounded-full animate-spin"></div>
          <p className="text-text-muted text-sm animate-pulse">Loading property details...</p>
        </div>
      </div>
    )
  }

  if (error || !property) {
    return (
      <div className="min-h-screen pt-24 pb-20 bg-bg-soft flex items-center justify-center px-6">
        <div className="bg-white border border-gray-100 max-w-md w-full rounded-2xl p-8 text-center shadow-md">
          <h2 className="text-2xl font-bold text-gray-800 Poppins">Property Not Found</h2>
          <p className="text-sm text-text-muted mt-3 font-light leading-relaxed">
            {error || 'The requested property could not be loaded.'}
          </p>
          <Link
            to="/listings"
            className="mt-6 inline-block bg-green-deep hover:bg-green-mid text-white font-medium text-sm rounded-xl px-6 py-2.5 shadow-sm transition-all"
          >
            Back to Listings
          </Link>
        </div>
      </div>
    )
  }

  const {
    title,
    location,
    price,
    property_type,
    land_area,
    built_up_area,
    bedrooms,
    bathrooms,
    description,
    images,
    status,
    nearby_landmarks,
  } = property

  // WA text content
  const waText = encodeURIComponent(`Hi, I'm interested in the property: "${title}" (ID: ${id}) listed on Southy Spaces.`)

  return (
    <div className="w-full min-h-screen bg-bg-soft pt-24 pb-20">
      <div className="max-w-6xl mx-auto px-6">
        
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-xs text-text-muted font-light mb-6 select-none">
          <Link to="/" className="hover:text-green-light transition-colors">Home</Link>
          <ChevronRight className="w-3 h-3 text-gray-400" />
          <Link to="/listings" className="hover:text-green-light transition-colors">Listings</Link>
          <ChevronRight className="w-3 h-3 text-gray-400" />
          <span className="text-text-dark font-normal line-clamp-1">{title}</span>
        </nav>

        {/* IMAGE GALLERY */}
        <section className="bg-white rounded-2xl border border-gray-100 p-4 shadow-xs mb-8">
          <div className="w-full max-h-[480px] aspect-video md:aspect-[21/9] overflow-hidden rounded-2xl bg-gray-50 relative">
            {activeImage ? (
              <img
                src={activeImage}
                alt={title}
                className="w-full h-full object-contain bg-gray-50"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                <HomeIcon className="w-16 h-16 stroke-1" />
              </div>
            )}

            {/* Badges Overlay */}
            <div className="absolute top-4 left-4 flex gap-2">
              {status === 'available' ? (
                <span className="bg-green-deep/90 backdrop-blur-xs text-white text-xs font-semibold px-4 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
                  Available
                </span>
              ) : (
                <span className="bg-gray-500/90 backdrop-blur-xs text-white text-xs font-semibold px-4 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
                  Sold
                </span>
              )}
              <span className="bg-gold/90 backdrop-blur-xs text-white text-xs font-semibold px-4 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
                {property_type}
              </span>
            </div>
          </div>

          {/* Thumbnail Strip */}
          {images && images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto mt-4 pb-2 scrollbar-thin">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`relative w-24 h-16 md:w-32 md:h-20 shrink-0 rounded-xl overflow-hidden border-2 transition-all ${
                    activeImage === img ? 'border-green-deep scale-95 shadow-sm' : 'border-transparent hover:border-gray-200'
                  }`}
                >
                  <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: Details (60%) */}
          <div className="lg:col-span-7 space-y-8 bg-white border border-gray-100 rounded-2xl p-6 md:p-8 shadow-xs">
            {/* Title & Price Header */}
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-text-dark Poppins leading-tight">
                {title}
              </h1>
              
              <div className="flex items-center gap-1.5 text-text-muted text-sm mt-3 font-light">
                <MapPin className="w-4 h-4 text-green-light" />
                <span>{location}</span>
              </div>

              <p className="text-3xl md:text-4xl font-bold text-green-deep mt-4">
                {price}
              </p>
            </div>

            <hr className="border-gray-100" />

            {/* Specs Grid */}
            <div>
              <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-4">
                Property Specifications
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 bg-gray-50/70 p-4 rounded-xl border border-gray-100">
                {/* Land Area */}
                <div className="flex flex-col">
                  <span className="text-xs text-text-muted font-light">Land Area</span>
                  <span className="text-sm font-semibold text-text-dark flex items-center gap-1.5 mt-1.5">
                    <Ruler className="w-4 h-4 text-gray-400" />
                    {land_area || 'N/A'}
                  </span>
                </div>
                
                {/* Built-up Area */}
                <div className="flex flex-col">
                  <span className="text-xs text-text-muted font-light">Built-up Area</span>
                  <span className="text-sm font-semibold text-text-dark flex items-center gap-1.5 mt-1.5">
                    <HomeIcon className="w-4 h-4 text-gray-400" />
                    {built_up_area || 'N/A'}
                  </span>
                </div>

                {/* Bedrooms */}
                <div className="flex flex-col">
                  <span className="text-xs text-text-muted font-light">Bedrooms</span>
                  <span className="text-sm font-semibold text-text-dark flex items-center gap-1.5 mt-1.5">
                    <Bed className="w-4 h-4 text-gray-400" />
                    {bedrooms > 0 ? `${bedrooms} BHK` : 'N/A'}
                  </span>
                </div>

                {/* Bathrooms */}
                <div className="flex flex-col">
                  <span className="text-xs text-text-muted font-light">Bathrooms</span>
                  <span className="text-sm font-semibold text-text-dark flex items-center gap-1.5 mt-1.5">
                    <Bath className="w-4 h-4 text-gray-400" />
                    {bathrooms > 0 ? `${bathrooms} Bath` : 'N/A'}
                  </span>
                </div>

                {/* Type */}
                <div className="flex flex-col">
                  <span className="text-xs text-text-muted font-light">Type</span>
                  <span className="text-sm font-semibold text-text-dark capitalize mt-1.5">
                    {property_type}
                  </span>
                </div>

                {/* Status */}
                <div className="flex flex-col">
                  <span className="text-xs text-text-muted font-light">Status</span>
                  <span className={`text-sm font-semibold mt-1.5 ${status === 'available' ? 'text-green-light' : 'text-gray-500'}`}>
                    {status === 'available' ? 'Available' : 'Sold'}
                  </span>
                </div>
              </div>
            </div>

            <hr className="border-gray-100" />

            {/* Description */}
            <div>
              <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">
                Overview & Description
              </h3>
              <p className="text-text-dark font-light text-sm leading-relaxed whitespace-pre-line">
                {description || 'No description provided for this listing.'}
              </p>
            </div>

            {/* Nearby Landmarks */}
            {nearby_landmarks && nearby_landmarks.length > 0 && (
              <>
                <hr className="border-gray-100" />
                <div>
                  <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-4">
                    Nearby Landmarks
                  </h3>
                  <div className="flex flex-wrap gap-2.5">
                    {nearby_landmarks.map((landmark, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-1.5 text-xs text-text-dark font-medium"
                      >
                        <MapPin className="w-3.5 h-3.5 text-green-light shrink-0" />
                        <span>{landmark}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

          </div>

          {/* RIGHT COLUMN: Sticky Side Panel (40%) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div className="bg-white border border-gray-100 rounded-2xl shadow-md p-6">
              <h3 className="text-lg font-bold text-text-dark Poppins mb-2">
                Interested in this property?
              </h3>
              <p className="text-xs text-text-muted font-light mb-6">
                Contact our local office directly or request a callback.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3.5 mb-6">
                {/* WhatsApp */}
                <a
                  href={`https://wa.me/918848470994?text=${waText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#25D366] hover:bg-[#20ba59] text-white rounded-xl py-3 flex items-center justify-center gap-2 font-semibold shadow-xs transition-all duration-300 hover:scale-[1.01]"
                >
                  <MessageSquare className="w-5 h-5 fill-white text-[#25D366]" />
                  <span>Inquire on WhatsApp</span>
                </a>

                {/* Call */}
                <a
                  href="tel:+918848470994"
                  className="w-full border border-green-deep text-green-deep hover:bg-green-deep hover:text-white rounded-xl py-3 flex items-center justify-center gap-2 font-semibold transition-all duration-300 hover:scale-[1.01]"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Representative</span>
                </a>

                {/* Share Link */}
                <button
                  onClick={handleShare}
                  className="w-full border border-gray-200 text-text-dark hover:bg-gray-50 rounded-xl py-3 flex items-center justify-center gap-2 font-semibold transition-all duration-300"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-green-light" />
                      <span className="text-green-light">Link Copied!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4" />
                      <span>Share Property</span>
                    </>
                  )}
                </button>
              </div>

              <hr className="border-gray-100 my-6" />

              {/* Callback inquiry form */}
              <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-4">
                Or Request a Callback
              </h4>
              <InquiryForm propertyId={id} propertyTitle={title} />
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

export default PropertyDetail

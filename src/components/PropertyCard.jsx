import React from 'react'
import { useNavigate } from 'react-router-dom'
import { MapPin, Ruler, Home, Bed, Star } from 'lucide-react'

export const PropertyCard = ({ property }) => {
  const navigate = useNavigate()
  const {
    id,
    title,
    location,
    price,
    property_type,
    land_area,
    built_up_area,
    bedrooms,
    images,
    status,
    is_featured,
  } = property

  const handleCardClick = () => {
    navigate(`/property/${id}`)
  }

  const mainImage = images && images.length > 0 ? images[0] : ''

  return (
    <div
      onClick={handleCardClick}
      className="bg-white rounded-2xl shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-300 overflow-hidden cursor-pointer flex flex-col group h-full"
    >
      {/* Image Area */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100 shrink-0">
        {mainImage ? (
          <img
            src={mainImage}
            alt={title}
            loading="lazy"
            className="w-full h-full object-contain bg-gray-50 transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-200 text-gray-400">
            <Home className="w-10 h-10 stroke-1" />
          </div>
        )}

        {/* Top-left: Featured Badge */}
        {is_featured && (
          <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs text-gold p-1.5 rounded-full shadow-sm">
            <Star className="w-4 h-4 fill-gold text-gold" />
          </div>
        )}

        {/* Top-right: Status Badge */}
        <div className="absolute top-3 right-3">
          {status === 'available' ? (
            <span className="bg-green-deep/90 backdrop-blur-xs text-white text-xs font-semibold px-3 py-1 rounded-full shadow-sm uppercase tracking-wider">
              Available
            </span>
          ) : (
            <span className="bg-gray-500/90 backdrop-blur-xs text-white text-xs font-semibold px-3 py-1 rounded-full shadow-sm uppercase tracking-wider">
              Sold
            </span>
          )}
        </div>

        {/* Property Type Badge (Overlay bottom left) */}
        <div className="absolute bottom-3 left-3 bg-black/50 backdrop-blur-xs text-white text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md">
          {property_type}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 flex flex-col justify-between flex-1">
        <div>
          {/* Title */}
          <h4 className="font-semibold text-gray-900 text-base line-clamp-1 group-hover:text-green-deep transition-colors">
            {title}
          </h4>

          {/* Location */}
          <div className="flex items-center gap-1 text-xs text-text-muted mt-1.5">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="line-clamp-1">{location}</span>
          </div>

          {/* Price */}
          <p className="font-bold text-green-deep text-lg mt-2.5">
            {price}
          </p>

          {/* Specs Row */}
          <div className="mt-3.5 flex flex-wrap gap-x-3 gap-y-1.5 text-[11px] text-text-muted border-t border-gray-50 pt-3">
            {land_area && (
              <div className="flex items-center gap-1">
                <Ruler className="w-3.5 h-3.5 text-gray-400" />
                <span>{land_area}</span>
              </div>
            )}
            {built_up_area && (
              <div className="flex items-center gap-1">
                <Home className="w-3.5 h-3.5 text-gray-400" />
                <span>{built_up_area}</span>
              </div>
            )}
            {bedrooms > 0 && (
              <div className="flex items-center gap-1">
                <Bed className="w-3.5 h-3.5 text-gray-400" />
                <span>{bedrooms} BHK</span>
              </div>
            )}
          </div>
        </div>

        {/* View Details Button */}
        <button
          onClick={(e) => {
            e.stopPropagation()
            handleCardClick()
          }}
          className="w-full text-center mt-4 border border-green-deep text-green-deep rounded-xl py-2.5 text-xs font-semibold tracking-wide uppercase transition-all duration-300 hover:bg-green-deep hover:text-white"
        >
          View Details
        </button>
      </div>
    </div>
  )
}

export default PropertyCard

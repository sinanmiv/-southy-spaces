import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'

const IMAGES = [
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1600',
  'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=1600',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1600',
]

const LOCATIONS = [
  { value: 'all', label: 'All Locations' },
  { value: 'Technopark', label: 'Technopark' },
  { value: 'Pettah', label: 'Pettah' },
  { value: 'Sreekaryam', label: 'Sreekaryam' },
  { value: 'Vattiyoorkavu', label: 'Vattiyoorkavu' },
  { value: 'Kazhakuttom', label: 'Kazhakuttom' },
  { value: 'Kowdiar', label: 'Kowdiar' },
  { value: 'Nalanchira', label: 'Nalanchira' },
]

export const HeroSlider = () => {
  const [currentIdx, setCurrentIdx] = useState(0)
  const [selectedLocation, setSelectedLocation] = useState('all')
  const [searchType, setSearchType] = useState('buy') // 'buy' or 'rent'
  const navigate = useNavigate()

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % IMAGES.length)
    }, 4000)
    return () => clearInterval(timer)
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    let url = `/listings?type=${searchType}`
    if (selectedLocation !== 'all') {
      url += `&location=${encodeURIComponent(selectedLocation)}`
    }
    navigate(url)
  }

  return (
    <div className="relative w-full h-[100svh] overflow-hidden flex items-center justify-center">
      {/* Background Images with Fade Transition */}
      {IMAGES.map((imgUrl, index) => (
        <div
          key={imgUrl}
          className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${
            index === currentIdx ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        >
          <img
            src={imgUrl}
            alt={`Slide ${index + 1}`}
            className="w-full h-full object-cover"
          />
        </div>
      ))}

      {/* Dark Gradient Overlay (bottom-heavy) */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/35 z-20" />

      {/* Centered Content */}
      <div className="relative z-30 text-center px-6 max-w-4xl w-full flex flex-col items-center select-none mt-12">
        {/* Title */}
        <h1 className="text-4xl md:text-6xl font-bold text-white tracking-tight Poppins leading-tight animate-fade-in">
          Trusted Spaces. True People.
        </h1>

        {/* Subtitle */}
        <p className="text-lg md:text-xl text-gray-200 font-light mt-4 max-w-xl animate-fade-in delay-200">
          Premium Properties in Trivandrum, Kerala
        </p>

        {/* Search Bar Container */}
        <form
          onSubmit={handleSearch}
          className="mt-10 bg-white/95 backdrop-blur-md p-3 rounded-2xl md:rounded-full shadow-2xl flex flex-col md:flex-row gap-3 items-center w-full max-w-2xl animate-fade-in delay-300 border border-white/20"
        >
          {/* Buy/Rent pill toggle */}
          <div className="flex bg-gray-100 p-1 rounded-full w-full md:w-auto border border-gray-200 shrink-0">
            <button
              type="button"
              onClick={() => setSearchType('buy')}
              className={`flex-1 md:flex-none px-6 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${
                searchType === 'buy'
                  ? 'bg-green-deep text-white shadow-sm'
                  : 'text-text-muted hover:text-text-dark'
              }`}
            >
              Buy
            </button>
            <button
              type="button"
              onClick={() => setSearchType('rent')}
              className={`flex-1 md:flex-none px-6 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${
                searchType === 'rent'
                  ? 'bg-green-deep text-white shadow-sm'
                  : 'text-text-muted hover:text-text-dark'
              }`}
            >
              Rent
            </button>
          </div>

          {/* Vertical divider on desktop */}
          <div className="hidden md:block h-8 w-px bg-gray-200" />

          {/* Location Select Dropdown */}
          <div className="w-full relative">
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full bg-transparent border-0 text-text-dark font-medium text-sm focus:ring-0 cursor-pointer pl-3 pr-8 py-2.5 outline-none appearance-none"
            >
              {LOCATIONS.map((loc) => (
                <option key={loc.value} value={loc.value}>
                  {loc.label}
                </option>
              ))}
            </select>
            {/* Custom arrow down symbol */}
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-text-muted">
              <svg
                className="w-4 h-4 fill-current"
                viewBox="0 0 20 20"
              >
                <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
              </svg>
            </div>
          </div>

          {/* Search Button */}
          <button
            type="submit"
            className="w-full md:w-auto bg-gold hover:bg-[#B5943C] text-white rounded-xl md:rounded-full px-8 py-3 flex items-center justify-center gap-2 font-semibold shadow-md transition-all duration-300 hover:scale-[1.02] shrink-0"
          >
            <Search className="w-4 h-4" />
            <span>Search</span>
          </button>
        </form>
      </div>

      {/* Slide indicators at bottom */}
      <div className="absolute bottom-6 z-30 flex gap-2">
        {IMAGES.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIdx(idx)}
            className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
              idx === currentIdx ? 'bg-gold w-6' : 'bg-white/50 hover:bg-white'
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  )
}

export default HeroSlider

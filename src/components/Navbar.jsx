import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, PhoneCall } from 'lucide-react'

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const location = useLocation()

  const isHome = location.pathname === '/'

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true)
      } else {
        setIsScrolled(false)
      }
    }

    // Initial check
    handleScroll()

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close mobile menu when changing route
  useEffect(() => {
    setIsOpen(false)
  }, [location])

  const navbarBgClass = isHome
    ? isScrolled
      ? 'bg-white shadow-md text-text-dark border-b border-gray-100'
      : 'bg-transparent text-white'
    : 'bg-white shadow-md text-text-dark border-b border-gray-100'

  const logoColorClass = isHome && !isScrolled ? 'text-white' : 'text-green-deep'
  const linkColorClass = isHome && !isScrolled ? 'text-white hover:text-gold' : 'text-text-dark hover:text-green-deep'

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${navbarBgClass}`}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <span className={`text-2xl font-bold tracking-tight Poppins ${logoColorClass}`}>
            Southy Spaces
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8 font-medium">
          <Link to="/" className={`transition-colors ${linkColorClass}`}>
            Home
          </Link>
          <Link to="/listings" className={`transition-colors ${linkColorClass}`}>
            Listings
          </Link>
          <a
            href="https://wa.me/918848470994?text=Hi%2C%20I%27m%20inquiring%20about%20properties%20via%20Southy%20Spaces."
            target="_blank"
            rel="noopener noreferrer"
            className={`transition-colors ${linkColorClass} flex items-center gap-1.5`}
          >
            Contact
          </a>
          <Link
            to="/admin"
            className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wider uppercase border transition-all ${
              isHome && !isScrolled
                ? 'border-white text-white hover:bg-white hover:text-green-deep'
                : 'border-green-deep text-green-deep hover:bg-green-deep hover:text-white'
            }`}
          >
            Admin
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden p-1 focus:outline-none"
          aria-label="Toggle menu"
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white text-text-dark border-t border-gray-100 shadow-xl animate-fade-in absolute w-full left-0 top-full">
          <div className="px-6 py-6 flex flex-col gap-4 font-medium">
            <Link to="/" onClick={() => setIsOpen(false)} className="py-2 hover:text-green-deep">
              Home
            </Link>
            <Link to="/listings" onClick={() => setIsOpen(false)} className="py-2 hover:text-green-deep">
              Listings
            </Link>
            <a
              href="https://wa.me/918848470994?text=Hi%2C%20I%27m%20inquiring%20about%20properties%20via%20Southy%20Spaces."
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsOpen(false)}
              className="py-2 hover:text-green-deep flex items-center gap-2"
            >
              Contact (WhatsApp)
            </a>
            <hr className="border-gray-100 my-1" />
            <Link
              to="/admin"
              onClick={() => setIsOpen(false)}
              className="py-2 text-green-deep font-semibold"
            >
              Admin Dashboard
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar

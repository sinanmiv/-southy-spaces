import React from 'react'
import { Link } from 'react-router-dom'
import { Phone, MessageSquare, MapPin, Instagram, Youtube } from 'lucide-react'

export const Footer = () => {
  return (
    <footer className="bg-green-deep text-white pt-16 pb-8 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 border-b border-[#1A5C42] pb-12">
        {/* Column 1: Brand details */}
        <div>
          <h3 className="text-2xl font-bold tracking-tight Poppins mb-4">
            Southy Spaces
          </h3>
          <p className="text-gray-300 font-light text-sm mb-4 leading-relaxed max-w-sm">
            Trusted Spaces. True People. We bring you premium residential plots, 
            luxury villas, and commercial spaces across Trivandrum, Kerala.
          </p>
          <p className="text-xs text-gray-400 font-light">
            Luxury Real Estate, Simplified.
          </p>
          <div className="flex items-center gap-3.5 mt-6">
            <a
              href="https://www.instagram.com/southy_kerala_?igsh=MTBvbHQ0bmF2NjUydw=="
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#1A5C42] hover:bg-gold text-white hover:text-green-deep p-2.5 rounded-full transition-all duration-300 shadow-xs flex items-center justify-center shrink-0 border border-[#2E7D55]/30"
              aria-label="Instagram"
            >
              <Instagram className="w-5 h-5" />
            </a>
            <a
              href="https://www.youtube.com/@SouthyKerala"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#1A5C42] hover:bg-gold text-white hover:text-green-deep p-2.5 rounded-full transition-all duration-300 shadow-xs flex items-center justify-center shrink-0 border border-[#2E7D55]/30"
              aria-label="YouTube"
            >
              <Youtube className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* Column 2: Quick Links */}
        <div>
          <h4 className="text-sm font-semibold tracking-wider uppercase text-gold mb-4">
            Quick Links
          </h4>
          <ul className="space-y-2.5 text-sm text-gray-300 font-light">
            <li>
              <Link to="/" className="hover:text-gold transition-colors">Home</Link>
            </li>
            <li>
              <Link to="/listings" className="hover:text-gold transition-colors">All Listings</Link>
            </li>
            <li>
              <Link to="/listings?type=plot" className="hover:text-gold transition-colors">Plots</Link>
            </li>
            <li>
              <Link to="/listings?type=house" className="hover:text-gold transition-colors">Houses & Villas</Link>
            </li>
            <li>
              <Link to="/listings?type=rental" className="hover:text-gold transition-colors">Rentals</Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Contact */}
        <div>
          <h4 className="text-sm font-semibold tracking-wider uppercase text-gold mb-4">
            Contact Us
          </h4>
          <ul className="space-y-3.5 text-sm text-gray-300 font-light">
            <li className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-gold shrink-0 mt-0.5" />
              <span>
                Southy Spaces HQ, 3rd Floor, Bypass Road,
                <br />
                Technopark Phase 1, Trivandrum, Kerala - 695581
              </span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-gold" />
              <a href="tel:+918848470994" className="hover:text-gold transition-colors">
                +91 88484 70994
              </a>
            </li>
            <li className="flex items-center gap-3">
              <MessageSquare className="w-4 h-4 text-gold" />
              <a
                href="https://wa.me/918848470994"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gold transition-colors"
              >
                Chat on WhatsApp
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom copyright */}
      <div className="max-w-7xl mx-auto pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 font-light gap-4">
        <p className="text-center sm:text-left">
          © 2025 Southy Spaces. All rights reserved.
          <span className="block sm:inline sm:ml-2 text-gray-400">
            | Created & maintained by{' '}
            <a
              href="https://vandr-space.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold hover:underline font-medium transition-all"
            >
              vandr.space
            </a>
          </span>
        </p>
        <div className="flex gap-6">
          <Link to="/admin/login" className="hover:text-gold transition-colors">Admin Access</Link>
          <a href="#" className="hover:text-gold transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-gold transition-colors">Terms of Service</a>
        </div>
      </div>
    </footer>
  )
}

export default Footer

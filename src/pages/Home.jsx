import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { getProperties } from '../lib/properties'
import HeroSlider from '../components/HeroSlider'
import PropertyCard from '../components/PropertyCard'
import { Landmark, Home as HomeIcon, Key, ArrowRight, Phone, MessageSquare } from 'lucide-react'

export const Home = () => {
  const [featured, setFeatured] = useState([])
  const [latest, setLatest] = useState([])
  const [technopark, setTechnopark] = useState([])
  const [counts, setCounts] = useState({ plot: 0, house: 0, rental: 0 })
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchHomeData = async () => {
      setLoading(true)
      try {
        // 1. Featured properties
        const featuredData = await getProperties({ is_featured: true, limit: 4 })
        setFeatured(featuredData)

        // 2. Latest properties
        const latestData = await getProperties({ limit: 6 })
        setLatest(latestData)

        // 3. Near Technopark
        const technoparkData = await getProperties({ location: 'Technopark', limit: 4 })
        setTechnopark(technoparkData)

        // 4. Counts by category
        const { data: countData } = await supabase
          .from('properties')
          .select('property_type')
        
        if (countData) {
          const tally = { plot: 0, house: 0, rental: 0 }
          countData.forEach((item) => {
            if (tally[item.property_type] !== undefined) {
              tally[item.property_type]++
            }
          })
          setCounts(tally)
        }
      } catch (err) {
        console.error('Error fetching homepage data:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchHomeData()
  }, [])

  // Loading skeleton helper
  const SkeletonGrid = ({ count = 4, cols = 'grid-cols-1 md:grid-cols-4' }) => (
    <div className={`grid ${cols} gap-6`}>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="bg-white rounded-2xl p-4 border border-gray-100 flex flex-col gap-4 animate-pulse">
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
    <div className="w-full min-h-screen bg-bg-soft">
      {/* Section 1: Hero Slider */}
      <HeroSlider />

      {/* Section 2: Featured Properties */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="mb-10 text-center md:text-left">
          <h2 className="text-3xl font-bold tracking-tight Poppins text-text-dark inline-block relative">
            Featured Properties
            <span className="absolute left-0 bottom-[-8px] w-12 h-[3px] bg-gold rounded-full" />
          </h2>
          <p className="text-text-muted text-sm mt-3.5 font-light">
            Handpicked luxury and premium options across Trivandrum.
          </p>
        </div>

        {loading ? (
          <SkeletonGrid count={4} cols="grid-cols-1 sm:grid-cols-2 md:grid-cols-4" />
        ) : featured.length > 0 ? (
          <div className="flex gap-6 overflow-x-auto pb-4 snap-x md:grid md:grid-cols-4 scrollbar-thin">
            {featured.map((property) => (
              <div key={property.id} className="w-[85vw] shrink-0 snap-align-start md:w-auto">
                <PropertyCard property={property} />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-text-muted py-8 font-light">No featured properties available at the moment.</p>
        )}
      </section>

      {/* Section 3: Latest Listings */}
      <section className="bg-white py-20 px-6 border-y border-gray-100">
        <div className="max-w-7xl mx-auto">
          <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold tracking-tight Poppins text-text-dark">
                Latest Listings
              </h2>
              <p className="text-text-muted text-sm mt-2 font-light">
                Explore our newest properties added to the market.
              </p>
            </div>
            <Link
              to="/listings"
              className="text-sm font-semibold text-green-light hover:text-green-deep flex items-center gap-1.5 self-start group underline decoration-2 underline-offset-4"
            >
              <span>View All Listings</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {loading ? (
            <SkeletonGrid count={6} cols="grid-cols-1 sm:grid-cols-2 md:grid-cols-3" />
          ) : latest.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
              {latest.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <p className="text-center text-text-muted py-8 font-light">No properties listed yet.</p>
          )}
        </div>
      </section>

      {/* Section 4: Near Technopark */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="mb-10 text-center md:text-left">
          <h2 className="text-3xl font-bold tracking-tight Poppins text-text-dark">
            Near Technopark
          </h2>
          <p className="text-text-muted text-sm mt-2 font-light">
            Perfect for IT professionals looking to stay close to work.
          </p>
        </div>

        {loading ? (
          <SkeletonGrid count={4} cols="grid-cols-1 sm:grid-cols-2 md:grid-cols-4" />
        ) : technopark.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {technopark.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <p className="text-center text-text-muted py-8 font-light">No properties found near Technopark currently.</p>
        )}
      </section>

      {/* Section 5: Browse by Category */}
      <section className="bg-white py-20 px-6 border-t border-gray-100">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold tracking-tight Poppins text-text-dark">
              Browse by Category
            </h2>
            <p className="text-text-muted text-sm mt-2 font-light">
              Select a category to filter listings instantly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Plots */}
            <div
              onClick={() => navigate('/listings?type=plot')}
              className="bg-green-deep text-white p-8 rounded-2xl cursor-pointer hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group min-h-[220px]"
            >
              <div>
                <div className="bg-[#1A5C42] w-12 h-12 rounded-xl flex items-center justify-center mb-6">
                  <Landmark className="w-6 h-6 text-gold" />
                </div>
                <h3 className="text-xl font-bold Poppins">Plots</h3>
                <p className="text-xs text-gray-300 font-light mt-1">
                  {counts.plot} {counts.plot === 1 ? 'Property' : 'Properties'} listed
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold group-hover:underline mt-4">
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Houses */}
            <div
              onClick={() => navigate('/listings?type=house')}
              className="bg-green-deep text-white p-8 rounded-2xl cursor-pointer hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group min-h-[220px]"
            >
              <div>
                <div className="bg-[#1A5C42] w-12 h-12 rounded-xl flex items-center justify-center mb-6">
                  <HomeIcon className="w-6 h-6 text-gold" />
                </div>
                <h3 className="text-xl font-bold Poppins">Houses & Villas</h3>
                <p className="text-xs text-gray-300 font-light mt-1">
                  {counts.house} {counts.house === 1 ? 'Property' : 'Properties'} listed
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold group-hover:underline mt-4">
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Rentals */}
            <div
              onClick={() => navigate('/listings?type=rental')}
              className="bg-green-deep text-white p-8 rounded-2xl cursor-pointer hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group min-h-[220px]"
            >
              <div>
                <div className="bg-[#1A5C42] w-12 h-12 rounded-xl flex items-center justify-center mb-6">
                  <Key className="w-6 h-6 text-gold" />
                </div>
                <h3 className="text-xl font-bold Poppins">Rentals</h3>
                <p className="text-xs text-gray-300 font-light mt-1">
                  {counts.rental} {counts.rental === 1 ? 'Property' : 'Properties'} listed
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold group-hover:underline mt-4">
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: CTA Banner */}
      <section className="bg-green-deep text-white py-16 px-6 relative overflow-hidden">
        <div className="max-w-4xl mx-auto text-center flex flex-col items-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold Poppins leading-tight">
            Looking for your perfect property in Trivandrum?
          </h2>
          <p className="text-base text-gray-300 font-light mt-3.5 max-w-lg">
            Talk to our team directly. No middlemen.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center gap-4 w-full justify-center">
            {/* WhatsApp */}
            <a
              href="https://wa.me/918848470994?text=Hi,%20I'm%20interested%20in%20properties%20in%20Trivandrum"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto bg-[#25D366] hover:bg-[#20ba59] text-white rounded-xl px-8 py-3.5 flex items-center justify-center gap-2 font-semibold shadow-md transition-all duration-300 hover:scale-[1.02]"
            >
              <MessageSquare className="w-5 h-5 fill-white text-[#25D366]" />
              <span>WhatsApp Us</span>
            </a>

            {/* Call */}
            <a
              href="tel:+918848470994"
              className="w-full sm:w-auto border border-white hover:bg-white hover:text-green-deep text-white rounded-xl px-8 py-3.5 flex items-center justify-center gap-2 font-semibold transition-all duration-300 hover:scale-[1.02]"
            >
              <Phone className="w-4 h-4" />
              <span>Call Us</span>
            </a>
          </div>
        </div>
        {/* Subtle decorative background circles */}
        <div className="absolute top-[-50px] right-[-50px] w-64 h-64 rounded-full bg-[#1A5C42]/20 blur-2xl pointer-events-none" />
        <div className="absolute bottom-[-80px] left-[-80px] w-80 h-80 rounded-full bg-[#1A5C42]/20 blur-2xl pointer-events-none" />
      </section>
    </div>
  )
}

export default Home

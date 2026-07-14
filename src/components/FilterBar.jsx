import React from 'react'
import { useSearchParams } from 'react-router-dom'
import { Filter, SlidersHorizontal } from 'lucide-react'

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

const BUY_BUDGETS = [
  { value: 'all', label: 'All Budgets' },
  { value: 'under-30l', label: 'Under ₹30 Lakhs' },
  { value: '30l-60l', label: '₹30 Lakhs – ₹60 Lakhs' },
  { value: '60l-1cr', label: '₹60 Lakhs – ₹1 Crore' },
  { value: 'above-1cr', label: 'Above ₹1 Crore' },
]

const RENT_BUDGETS = [
  { value: 'all', label: 'All Budgets' },
  { value: 'under-8k', label: 'Under ₹8,000' },
  { value: '8k-15k', label: '₹8,000 – ₹15,000' },
  { value: 'above-15k', label: 'Above ₹15,000' },
]

export const FilterBar = () => {
  const [searchParams, setSearchParams] = useSearchParams()

  const currentType = searchParams.get('type') || 'all'
  const currentLocation = searchParams.get('location') || 'all'
  const currentBudget = searchParams.get('budget') || 'all'

  // Update URL search parameters
  const updateFilter = (key, value) => {
    const newParams = new URLSearchParams(searchParams)
    if (value === 'all') {
      newParams.delete(key)
    } else {
      newParams.set(key, value)
    }
    
    // Reset budget if type changes between rental and buy/sale
    if (key === 'type') {
      newParams.delete('budget')
    }

    setSearchParams(newParams)
  }

  const handleTypeSelect = (typeVal) => {
    updateFilter('type', typeVal)
  }

  const isRentalMode = currentType === 'rental' || currentType === 'rent'
  const budgetOptions = isRentalMode ? RENT_BUDGETS : BUY_BUDGETS

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 max-w-7xl mx-auto w-full mb-8 animate-fade-in">
      <div className="flex flex-col gap-6">
        {/* Row 1: Type Pill Toggles */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-green-deep shrink-0" />
            <h3 className="font-semibold text-text-dark text-lg Poppins">Filter Properties</h3>
          </div>
          
          <div className="flex flex-wrap gap-2 bg-gray-50 p-1.5 rounded-2xl border border-gray-100">
            {[
              { value: 'all', label: 'All Types' },
              { value: 'plot', label: 'Plots' },
              { value: 'house', label: 'Houses' },
              { value: 'rental', label: 'Rentals' },
            ].map((typeItem) => {
              const isActive = currentType === typeItem.value || 
                (typeItem.value === 'all' && (currentType === 'buy' || currentType === 'rent'))
              return (
                <button
                  key={typeItem.value}
                  type="button"
                  onClick={() => handleTypeSelect(typeItem.value)}
                  className={`px-5 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
                    isActive
                      ? 'bg-green-deep text-white shadow-md'
                      : 'text-text-muted hover:text-text-dark'
                  }`}
                >
                  {typeItem.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Row 2: Select Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Location Dropdown */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-text-muted uppercase tracking-wider">Location</label>
            <div className="relative">
              <select
                value={currentLocation}
                onChange={(e) => updateFilter('location', e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-text-dark font-medium focus:border-green-light focus:bg-white focus:ring-1 focus:ring-green-light outline-none appearance-none cursor-pointer"
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc.value} value={loc.value}>
                    {loc.label}
                  </option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-text-muted">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                  <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Budget Dropdown */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-text-muted uppercase tracking-wider">
              {isRentalMode ? 'Monthly Rent Budget' : 'Purchase Budget'}
            </label>
            <div className="relative">
              <select
                value={currentBudget}
                onChange={(e) => updateFilter('budget', e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-text-dark font-medium focus:border-green-light focus:bg-white focus:ring-1 focus:ring-green-light outline-none appearance-none cursor-pointer"
              >
                {budgetOptions.map((budget) => (
                  <option key={budget.value} value={budget.value}>
                    {budget.label}
                  </option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-text-muted">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                  <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Clear Filters Helper Link (Only visible if any filters are active) */}
        {(currentType !== 'all' || currentLocation !== 'all' || currentBudget !== 'all') && (
          <div className="flex justify-end mt-1">
            <button
              onClick={() => setSearchParams({})}
              className="text-xs text-green-light hover:text-green-deep font-semibold underline decoration-2 underline-offset-4"
            >
              Reset all filters
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default FilterBar

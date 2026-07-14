import { supabase } from './supabase'

// Helper to parse price string to number for client-side filtering
export const parsePrice = (priceStr) => {
  if (!priceStr) return 0
  
  const cleanStr = priceStr.toLowerCase().replace(/,/g, '').trim()
  
  // Rental check (e.g. ₹12,000/month or 12k)
  if (cleanStr.includes('/month') || cleanStr.includes('k')) {
    const num = parseFloat(cleanStr.replace(/[^0-9.]/g, '')) || 0
    if (cleanStr.includes('k')) return num * 1000
    return num
  }
  
  // Buy check: Lakhs vs Crores
  if (cleanStr.includes('crore')) {
    const num = parseFloat(cleanStr.replace(/[^0-9.]/g, '')) || 0
    return num * 10000000 // 1 Crore = 100 Lakhs
  }
  
  if (cleanStr.includes('lakh')) {
    const num = parseFloat(cleanStr.replace(/[^0-9.]/g, '')) || 0
    return num * 100000
  }
  
  // Generic numeric fallback
  return parseFloat(cleanStr.replace(/[^0-9.]/g, '')) || 0
}

export const getProperties = async (filters = {}) => {
  let query = supabase.from('properties').select('*')
  
  // Database filters for location and type
  if (filters.location && filters.location !== 'all') {
    query = query.ilike('location', `%${filters.location}%`)
  }
  
  if (filters.type && filters.type !== 'all') {
    if (filters.type === 'buy') {
      query = query.in('property_type', ['plot', 'house'])
    } else if (filters.type === 'rent') {
      query = query.eq('property_type', 'rental')
    } else {
      query = query.eq('property_type', filters.type)
    }
  }

  if (filters.status) {
    query = query.eq('status', filters.status)
  }

  if (filters.is_featured !== undefined) {
    query = query.eq('is_featured', filters.is_featured)
  }

  // Order by created_at desc by default
  query = query.order('created_at', { ascending: false })

  if (filters.limit) {
    query = query.limit(filters.limit)
  }

  const { data, error } = await query
  if (error) throw error

  // Client-side filtering for budget since price is a formatted text field
  let filteredData = data || []

  if (filters.budget && filters.budget !== 'all') {
    filteredData = filteredData.filter((property) => {
      const numericPrice = parsePrice(property.price)
      
      if (property.property_type === 'rental') {
        if (filters.budget === 'under-8k') {
          return numericPrice < 8000
        } else if (filters.budget === '8k-15k') {
          return numericPrice >= 8000 && numericPrice <= 15000
        } else if (filters.budget === 'above-15k') {
          return numericPrice > 15000
        }
      } else {
        // Buy budgets
        if (filters.budget === 'under-30l') {
          return numericPrice < 3000000
        } else if (filters.budget === '30l-60l') {
          return numericPrice >= 3000000 && numericPrice <= 6000000
        } else if (filters.budget === '60l-1cr') {
          return numericPrice >= 6000000 && numericPrice <= 10000000
        } else if (filters.budget === 'above-1cr') {
          return numericPrice > 10000000
        }
      }
      return true
    })
  }

  return filteredData
}

export const getPropertyById = async (id) => {
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data
}

export const createProperty = async (property) => {
  const { data, error } = await supabase
    .from('properties')
    .insert([property])
    .select()

  if (error) throw error
  return data[0]
}

export const updateProperty = async (id, updates) => {
  const { data, error } = await supabase
    .from('properties')
    .update(updates)
    .eq('id', id)
    .select()

  if (error) throw error
  return data[0]
}

export const deleteProperty = async (id) => {
  const { error } = await supabase
    .from('properties')
    .delete()
    .eq('id', id)

  if (error) throw error
  return true
}

export const togglePropertyStatus = async (id, currentStatus) => {
  const nextStatus = currentStatus === 'available' ? 'sold' : 'available'
  return updateProperty(id, { status: nextStatus })
}

export const togglePropertyFeatured = async (id, currentFeatured) => {
  return updateProperty(id, { is_featured: !currentFeatured })
}

import { supabase } from './supabase'

export const createLead = async (leadData) => {
  const { data, error } = await supabase
    .from('leads')
    .insert([leadData])
    .select()

  if (error) throw error
  return data[0]
}

export const getLeads = async (limit = 20) => {
  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data || []
}

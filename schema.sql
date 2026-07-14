-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table: properties
CREATE TABLE IF NOT EXISTS properties (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    location TEXT NOT NULL,
    price TEXT NOT NULL,
    property_type TEXT NOT NULL CHECK (property_type IN ('plot', 'house', 'rental')),
    land_area TEXT,
    built_up_area TEXT,
    bedrooms INTEGER DEFAULT 0,
    bathrooms INTEGER DEFAULT 0,
    description TEXT,
    images TEXT[] DEFAULT '{}',
    status TEXT DEFAULT 'available' CHECK (status IN ('available', 'sold')),
    is_featured BOOLEAN DEFAULT false,
    nearby_landmarks TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Table: leads
CREATE TABLE IF NOT EXISTS leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    message TEXT,
    property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
    property_title TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable Row Level Security (RLS)
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Policies for properties
-- SELECT: open to all (public)
CREATE POLICY "Allow public select on properties" 
ON properties FOR SELECT 
USING (true);

-- INSERT/UPDATE/DELETE: restricted to authenticated users
CREATE POLICY "Allow authenticated insert on properties" 
ON properties FOR INSERT 
TO authenticated 
WITH CHECK (true);

CREATE POLICY "Allow authenticated update on properties" 
ON properties FOR UPDATE 
TO authenticated 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow authenticated delete on properties" 
ON properties FOR DELETE 
TO authenticated 
USING (true);


-- Policies for leads
-- INSERT: open to all (public)
CREATE POLICY "Allow public insert on leads" 
ON leads FOR INSERT 
WITH CHECK (true);

-- SELECT/UPDATE/DELETE: restricted to authenticated users
CREATE POLICY "Allow authenticated select on leads" 
ON leads FOR SELECT 
TO authenticated 
USING (true);

CREATE POLICY "Allow authenticated update on leads" 
ON leads FOR UPDATE 
TO authenticated 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow authenticated delete on leads" 
ON leads FOR DELETE 
TO authenticated 
USING (true);


-- Storage Bucket Policies
-- Note: Make sure the bucket 'property-images' exists in your Supabase storage.
-- Insert bucket configuration if missing (or create it through the Supabase Dashboard)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('property-images', 'property-images', true)
ON CONFLICT (id) DO NOTHING;

-- Set up storage policies for property-images bucket
-- SELECT (Read public images): open to all
CREATE POLICY "Allow public read on property-images"
ON storage.objects FOR SELECT
USING (bucket_id = 'property-images');

-- INSERT (Upload images): restricted to authenticated users
CREATE POLICY "Allow authenticated upload on property-images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'property-images');

-- UPDATE: restricted to authenticated users
CREATE POLICY "Allow authenticated update on property-images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'property-images')
WITH CHECK (bucket_id = 'property-images');

-- DELETE: restricted to authenticated users
CREATE POLICY "Allow authenticated delete on property-images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'property-images');


-- Seed Data (Insert 6 sample properties)
INSERT INTO properties (
    title, location, price, property_type, land_area, built_up_area, 
    bedrooms, bathrooms, description, images, status, is_featured, nearby_landmarks
) VALUES 
(
    'Luxury Villa Near Technopark', 
    'Technopark', 
    '₹1.2 Crores', 
    'house', 
    '8 Cents', 
    '2400 sqft', 
    4, 
    3,
    'A stunning luxury villa minutes from Technopark IT hub. Features modern architecture, open kitchen, private garden and covered parking.',
    ARRAY['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800'],
    'available', 
    true,
    ARRAY['Technopark Phase 1', 'Leela Kovalam', 'NH Bypass']
),
(
    'Prime Plot in Sreekaryam', 
    'Sreekaryam', 
    '₹28 Lakhs', 
    'plot', 
    '4 Cents', 
    '', 
    0, 
    0,
    'Clear title residential plot in fast-developing Sreekaryam area. Road frontage with all amenities nearby. Ideal for construction.',
    ARRAY['https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800'],
    'available', 
    true,
    ARRAY['Sreekaryam Junction', 'University of Kerala', 'Pettah']
),
(
    '2BHK Apartment for Rent', 
    'Kazhakuttom', 
    '₹12,000/month', 
    'rental', 
    '', 
    '950 sqft', 
    2, 
    2,
    'Fully furnished 2BHK apartment in prime Kazhakuttom location. Walking distance to Technopark. Ideal for IT professionals.',
    ARRAY['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'],
    'available', 
    false,
    ARRAY['Technopark Phase 3', 'Kazhakuttom Junction', 'InfoPark']
),
(
    'Independent House in Vattiyoorkavu', 
    'Vattiyoorkavu', 
    '₹65 Lakhs', 
    'house', 
    '6 Cents', 
    '1800 sqft', 
    3, 
    2,
    'Well-maintained independent house in quiet residential colony. Spacious rooms, tiled flooring, covered porch.',
    ARRAY['https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800'],
    'available', 
    false,
    ARRAY['Vattiyoorkavu Junction', 'Nalanchira', 'Medical College']
),
(
    'Commercial Plot Near NH Bypass', 
    'Pettah', 
    '₹85 Lakhs', 
    'plot', 
    '10 Cents', 
    '', 
    0, 
    0,
    'High-visibility commercial plot directly on NH Bypass frontage. Excellent for showroom, hospital, or business complex.',
    ARRAY['https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800'],
    'available', 
    true,
    ARRAY['NH Bypass', 'Pettah Junction', 'East Fort']
),
(
    '3BHK House in Kowdiar', 
    'Kowdiar', 
    '₹95 Lakhs', 
    'house', 
    '5 Cents', 
    '2100 sqft', 
    3, 
    3,
    'Premium 3BHK home in Kowdiar''s elite residential zone. Modular kitchen, granite flooring, landscaped garden.',
    ARRAY['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800'],
    'sold', 
    false,
    ARRAY['Kowdiar Palace', 'Museum Junction', 'Palayam']
);

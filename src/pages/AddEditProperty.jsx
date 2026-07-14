import React, { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { getPropertyById, createProperty, updateProperty } from '../lib/properties'
import { supabase } from '../lib/supabase'
import { ArrowLeft, X, Plus, Star, Upload, Link as LinkIcon, Trash2, Home, MapPin, AlertCircle } from 'lucide-react'

const COMMON_AREAS = [
  'Technopark',
  'Pettah',
  'Sreekaryam',
  'Vattiyoorkavu',
  'Kazhakuttom',
  'Kowdiar',
  'Nalanchira',
  'Palayam',
  'East Fort',
  'Medical College',
]

export const AddEditProperty = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditMode = !!id

  // Form States
  const [title, setTitle] = useState('')
  const [location, setLocation] = useState('')
  const [price, setPrice] = useState('')
  const [propertyType, setPropertyType] = useState('house')
  const [landArea, setLandArea] = useState('')
  const [builtUpArea, setBuiltUpArea] = useState('')
  const [bedrooms, setBedrooms] = useState(0)
  const [bathrooms, setBathrooms] = useState(0)
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('available')
  const [isFeatured, setIsFeatured] = useState(false)

  // Nearby Landmarks Tag System
  const [landmarkInput, setLandmarkInput] = useState('')
  const [landmarks, setLandmarks] = useState([])

  // Image list (contains URLs)
  const [images, setImages] = useState([])
  const [imageInputUrl, setImageInputUrl] = useState('') // Manual URL fallback

  // UI States
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [formLoading, setFormLoading] = useState(false)
  const [error, setError] = useState(null)

  // Fetch existing property details for editing
  useEffect(() => {
    if (isEditMode) {
      const fetchProperty = async () => {
        setFormLoading(true)
        setError(null)
        try {
          const data = await getPropertyById(id)
          setTitle(data.title || '')
          setLocation(data.location || '')
          setPrice(data.price || '')
          setPropertyType(data.property_type || 'house')
          setLandArea(data.land_area || '')
          setBuiltUpArea(data.built_up_area || '')
          setBedrooms(data.bedrooms ?? 0)
          setBathrooms(data.bathrooms ?? 0)
          setDescription(data.description || '')
          setImages(data.images || [])
          setStatus(data.status || 'available')
          setIsFeatured(data.is_featured || false)
          setLandmarks(data.nearby_landmarks || [])
        } catch (err) {
          console.error(err)
          setError('Failed to fetch property details. Verify if it exists.')
        } finally {
          setFormLoading(false)
        }
      }
      fetchProperty()
    }
  }, [id, isEditMode])

  // Landmark tags additions
  const handleAddLandmark = (e) => {
    e.preventDefault()
    if (landmarkInput.trim() && !landmarks.includes(landmarkInput.trim())) {
      setLandmarks([...landmarks, landmarkInput.trim()])
      setLandmarkInput('')
    }
  }

  const handleRemoveLandmark = (indexToRemove) => {
    setLandmarks(landmarks.filter((_, idx) => idx !== indexToRemove))
  }

  // Image manual URL additions
  const handleAddImageUrl = (e) => {
    e.preventDefault()
    if (imageInputUrl.trim() && !images.includes(imageInputUrl.trim())) {
      setImages([...images, imageInputUrl.trim()])
      setImageInputUrl('')
    }
  }

  // Upload file to Supabase Storage
  const handleFileUpload = async (e) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploading(true)
    setError(null)

    try {
      const newImages = [...images]

      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        
        // Validation: Types
        if (!file.type.match('image/jpeg') && !file.type.match('image/png') && !file.type.match('image/webp')) {
          throw new Error('Please select only JPEG, PNG, or WEBP images.')
        }

        // Clean filename, append timestamp to make it unique
        const cleanName = file.name.replace(/[^a-zA-Z0-9.]/g, '_')
        const path = `properties/${Date.now()}-${cleanName}`

        // Upload
        const { data, error: uploadErr } = await supabase.storage
          .from('property-images')
          .upload(path, file)

        if (uploadErr) {
          throw uploadErr
        }

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('property-images')
          .getPublicUrl(path)

        newImages.push(publicUrl)
      }

      setImages(newImages)
    } catch (err) {
      console.error('File upload error:', err)
      setError(
        err.message ||
          'Failed to upload images. Note: Ensure your "property-images" storage bucket exists and policies are configured.'
      )
    } finally {
      setUploading(false)
      // Reset input element
      e.target.value = ''
    }
  }

  const handleRemoveImage = (indexToRemove) => {
    setImages(images.filter((_, idx) => idx !== indexToRemove))
  }

  // Form submission
  const handleSave = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (!title.trim() || !location.trim() || !price.trim()) {
        throw new Error('Please fill in all required fields (Title, Location, Price).')
      }

      const payload = {
        title,
        location,
        price,
        property_type: propertyType,
        land_area: landArea,
        built_up_area: builtUpArea,
        bedrooms: parseInt(bedrooms) || 0,
        bathrooms: parseInt(bathrooms) || 0,
        description,
        images,
        status,
        is_featured: isFeatured,
        nearby_landmarks: landmarks,
      }

      if (isEditMode) {
        await updateProperty(id, payload)
      } else {
        await createProperty(payload)
      }

      navigate('/admin')
    } catch (err) {
      console.error(err)
      setError(err.message || 'Failed to save property. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (formLoading) {
    return (
      <div className="min-h-screen pt-24 pb-20 flex items-center justify-center bg-bg-soft">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-green-light border-t-transparent rounded-full animate-spin"></div>
          <p className="text-text-muted text-sm animate-pulse">Loading property editor...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full min-h-screen bg-bg-soft pt-24 pb-20">
      <div className="max-w-4xl mx-auto px-6">
        
        {/* Back Link */}
        <Link
          to="/admin"
          className="inline-flex items-center gap-2 text-xs font-semibold text-text-muted hover:text-green-deep uppercase tracking-wider mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>

        {/* Title Heading */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold Poppins text-text-dark">
            {isEditMode ? 'Edit Property Details' : 'Add New Property Listing'}
          </h1>
          <p className="text-text-muted text-xs font-light mt-1.5">
            {isEditMode ? `Updating ID: ${id}` : 'Fill in the fields below to create a new public listing.'}
          </p>
        </div>

        {error && (
          <div className="mb-8 bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 text-sm flex items-start gap-2.5 animate-fade-in">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-8">
          
          {/* SECTION 1: BASIC INFO */}
          <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm space-y-6">
            <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider border-b border-gray-50 pb-3">
              Basic Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Title */}
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-text-dark uppercase tracking-wider">
                  Property Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Premium 3BHK Villa near Kowdiar Palace"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:border-green-light focus:bg-white focus:ring-1 focus:ring-green-light outline-none"
                />
              </div>

              {/* Location with Datalist */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-text-dark uppercase tracking-wider">
                  Location (Area) *
                </label>
                <input
                  type="text"
                  required
                  list="areas-list"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Technopark"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:border-green-light focus:bg-white focus:ring-1 focus:ring-green-light outline-none"
                />
                <datalist id="areas-list">
                  {COMMON_AREAS.map((area) => (
                    <option key={area} value={area} />
                  ))}
                </datalist>
              </div>

              {/* Price */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-text-dark uppercase tracking-wider">
                  Price Label *
                </label>
                <input
                  type="text"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. ₹95 Lakhs or ₹15,000/month"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:border-green-light focus:bg-white focus:ring-1 focus:ring-green-light outline-none"
                />
              </div>

              {/* Property Type */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-text-dark uppercase tracking-wider">
                  Property Type *
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:border-green-light focus:bg-white focus:ring-1 focus:ring-green-light outline-none cursor-pointer"
                >
                  <option value="house">House & Villa</option>
                  <option value="plot">Plot / Land</option>
                  <option value="rental">Rental</option>
                </select>
              </div>
            </div>
          </div>

          {/* SECTION 2: PROPERTY DETAILS */}
          <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm space-y-6">
            <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider border-b border-gray-50 pb-3">
              Size & Layout Specs
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {/* Land Area */}
              <div className="flex flex-col gap-1.5 col-span-2">
                <label className="text-xs font-semibold text-text-dark uppercase tracking-wider">
                  Land Area (e.g. Cents)
                </label>
                <input
                  type="text"
                  value={landArea}
                  onChange={(e) => setLandArea(e.target.value)}
                  placeholder="e.g. 5 Cents"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:border-green-light focus:bg-white focus:ring-1 focus:ring-green-light outline-none"
                />
              </div>

              {/* Built Up Area */}
              <div className="flex flex-col gap-1.5 col-span-2">
                <label className="text-xs font-semibold text-text-dark uppercase tracking-wider">
                  Built Up Area (e.g. sqft)
                </label>
                <input
                  type="text"
                  value={builtUpArea}
                  onChange={(e) => setBuiltUpArea(e.target.value)}
                  placeholder="e.g. 1800 sqft"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:border-green-light focus:bg-white focus:ring-1 focus:ring-green-light outline-none"
                />
              </div>

              {/* Bedrooms */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-text-dark uppercase tracking-wider">
                  Bedrooms Count
                </label>
                <input
                  type="number"
                  min="0"
                  value={bedrooms}
                  onChange={(e) => setBedrooms(parseInt(e.target.value) || 0)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:border-green-light focus:bg-white focus:ring-1 focus:ring-green-light outline-none"
                />
              </div>

              {/* Bathrooms */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-text-dark uppercase tracking-wider">
                  Bathrooms Count
                </label>
                <input
                  type="number"
                  min="0"
                  value={bathrooms}
                  onChange={(e) => setBathrooms(parseInt(e.target.value) || 0)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:border-green-light focus:bg-white focus:ring-1 focus:ring-green-light outline-none"
                />
              </div>
            </div>
          </div>

          {/* SECTION 3: DESCRIPTION */}
          <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm space-y-6">
            <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider border-b border-gray-50 pb-3">
              Description Overview
            </h3>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-text-dark uppercase tracking-wider">
                Full Description Overview
              </label>
              <textarea
                required
                rows={6}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe key features, water supply details, location benefits, proximity to key infrastructure, road frontage, etc..."
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:border-green-light focus:bg-white focus:ring-1 focus:ring-green-light outline-none resize-none"
              />
            </div>
          </div>

          {/* SECTION 4: NEARBY LANDMARKS */}
          <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm space-y-6">
            <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider border-b border-gray-50 pb-3">
              Nearby Landmarks
            </h3>

            <div className="flex gap-3">
              <input
                type="text"
                value={landmarkInput}
                onChange={(e) => setLandmarkInput(e.target.value)}
                placeholder="e.g. Kowdiar Palace (500m)"
                className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:border-green-light focus:bg-white focus:ring-1 focus:ring-green-light outline-none"
              />
              <button
                type="button"
                onClick={handleAddLandmark}
                className="bg-green-deep hover:bg-green-mid text-white px-5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                Add
              </button>
            </div>

            {/* Landmarks tags list */}
            {landmarks.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {landmarks.map((tag, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1.5 bg-gray-100 border border-gray-200 text-text-dark text-xs rounded-full px-3 py-1 font-medium select-none"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveLandmark(idx)}
                      className="text-text-muted hover:text-red-500 rounded-full focus:outline-none"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SECTION 5: STATUS & SETTINGS */}
          <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm space-y-6">
            <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider border-b border-gray-50 pb-3">
              Publish Settings
            </h3>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              {/* Status Toggle */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                  Availability Status
                </label>
                <div className="flex bg-gray-50 border border-gray-200 rounded-xl p-1 shrink-0 w-fit">
                  <button
                    type="button"
                    onClick={() => setStatus('available')}
                    className={`px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                      status === 'available'
                        ? 'bg-green-deep text-white shadow-xs'
                        : 'text-text-muted hover:text-text-dark'
                    }`}
                  >
                    Available
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus('sold')}
                    className={`px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                      status === 'sold'
                        ? 'bg-gray-400 text-white shadow-xs'
                        : 'text-text-muted hover:text-text-dark'
                    }`}
                  >
                    Sold
                  </button>
                </div>
              </div>

              {/* Featured toggle */}
              <label className="flex items-center gap-3 cursor-pointer select-none mt-2 sm:mt-0">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-5 h-5 rounded-md border-gray-300 text-green-deep focus:ring-green-light cursor-pointer"
                />
                <div className="flex items-center gap-1">
                  <Star className={`w-4 h-4 ${isFeatured ? 'fill-gold text-gold' : 'text-text-muted'}`} />
                  <span className="text-sm font-semibold text-text-dark uppercase tracking-wider">
                    Feature on Homepage
                  </span>
                </div>
              </label>
            </div>
          </div>

          {/* SECTION 6: IMAGES UPLOAD */}
          <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm space-y-6">
            <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider border-b border-gray-50 pb-3">
              Gallery Images
            </h3>

            {/* Direct file upload zone */}
            <div className="relative border-2 border-dashed border-gray-200 rounded-2xl hover:border-green-light hover:bg-green-50/10 transition-all p-8 flex flex-col items-center justify-center text-center cursor-pointer select-none">
              <input
                type="file"
                multiple
                accept="image/jpeg, image/png, image/webp"
                onChange={handleFileUpload}
                disabled={uploading}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <Upload className="w-10 h-10 text-gray-400 mb-3" />
              <p className="text-sm font-semibold text-text-dark">
                Drag and drop images or click to select
              </p>
              <p className="text-xs text-text-muted mt-1.5 font-light">
                Supports JPEG, PNG, WEBP files
              </p>
              {uploading && (
                <div className="absolute inset-0 bg-white/90 rounded-2xl flex items-center justify-center gap-2 text-sm font-semibold text-green-deep">
                  <div className="w-5 h-5 border-2 border-green-deep border-t-transparent rounded-full animate-spin"></div>
                  <span>Uploading files to Supabase storage...</span>
                </div>
              )}
            </div>

            {/* Manual Image URL Additions */}
            <div className="flex flex-col gap-2 border border-gray-50 bg-gray-50/50 p-4 rounded-xl">
              <label className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                Or Add Image via Public URL
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={imageInputUrl}
                  onChange={(e) => setImageInputUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="flex-1 bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:border-green-light outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="bg-gray-100 hover:bg-gray-200 border border-gray-200 text-text-dark px-4 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
                >
                  <LinkIcon className="w-3.5 h-3.5" />
                  <span>Link</span>
                </button>
              </div>
            </div>

            {/* Preview Grid */}
            {images.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                  Images Preview ({images.length})
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {images.map((url, idx) => (
                    <div
                      key={idx}
                      className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-gray-100 border border-gray-200 shadow-xs"
                    >
                      <img src={url} alt={`Preview ${idx + 1}`} className="w-full h-full object-contain bg-gray-50" />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        className="absolute top-2 right-2 bg-black/60 hover:bg-red-600 text-white rounded-full p-1.5 transition-all opacity-90 sm:opacity-0 sm:group-hover:opacity-100 shadow-sm"
                        title="Remove Image"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* SUBMIT BUTTON */}
          <div className="flex items-center gap-4 justify-end pt-4">
            <Link
              to="/admin"
              className="px-6 py-3 border border-gray-200 text-text-muted rounded-xl hover:bg-gray-100 font-semibold text-sm transition-colors uppercase tracking-wider text-center"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="bg-green-deep hover:bg-green-mid text-white font-semibold rounded-xl px-10 py-3 text-sm flex items-center justify-center gap-2 shadow-md transition-all duration-300 disabled:opacity-50 hover:scale-[1.01]"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <span>Save Property</span>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}

export default AddEditProperty

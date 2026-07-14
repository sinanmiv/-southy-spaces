import React, { useState } from 'react'
import { createLead } from '../lib/leads'
import { CheckCircle2, AlertTriangle, Send } from 'lucide-react'

export const InquiryForm = ({ propertyId, propertyTitle }) => {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState(
    propertyTitle ? `Hi, I'm interested in "${propertyTitle}"` : "Hi, I'm interested in this property"
  )
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      if (!name.trim() || !phone.trim()) {
        throw new Error('Name and Phone number are required.')
      }

      await createLead({
        name,
        phone,
        message,
        property_id: propertyId || null,
        property_title: propertyTitle || null,
      })

      setSuccess(true)
      setName('')
      setPhone('')
      // Message reset
      setMessage(
        propertyTitle ? `Hi, I'm interested in "${propertyTitle}"` : "Hi, I'm interested in this property"
      )
    } catch (err) {
      console.error(err)
      setError(err.message || 'Failed to submit inquiry. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="bg-green-50/50 border border-green-200 rounded-2xl p-6 text-center flex flex-col items-center gap-3 animate-fade-in">
        <CheckCircle2 className="w-12 h-12 text-green-light" />
        <h4 className="font-semibold text-green-deep text-lg Poppins">Inquiry Submitted</h4>
        <p className="text-sm text-text-muted">
          Thank you! We'll contact you soon.
        </p>
        <button
          onClick={() => setSuccess(false)}
          className="mt-2 text-xs font-semibold text-green-deep underline"
        >
          Send another message
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-xs flex items-center gap-2 animate-fade-in">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Name Input */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className="text-xs font-semibold text-text-muted uppercase tracking-wider">
          Your Name *
        </label>
        <input
          type="text"
          id="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your full name"
          className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-text-dark focus:border-green-light focus:bg-white focus:ring-1 focus:ring-green-light outline-none"
        />
      </div>

      {/* Phone Input */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="phone" className="text-xs font-semibold text-text-muted uppercase tracking-wider">
          Phone Number *
        </label>
        <input
          type="tel"
          id="phone"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Enter phone (e.g. +91 9400000000)"
          className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-text-dark focus:border-green-light focus:bg-white focus:ring-1 focus:ring-green-light outline-none"
        />
      </div>

      {/* Message Input */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="message" className="text-xs font-semibold text-text-muted uppercase tracking-wider">
          Message
        </label>
        <textarea
          id="message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-text-dark focus:border-green-light focus:bg-white focus:ring-1 focus:ring-green-light outline-none resize-none"
        />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-green-deep hover:bg-green-mid text-white font-semibold rounded-xl py-3 text-sm flex items-center justify-center gap-2 shadow-md transition-all duration-300 disabled:opacity-50 hover:scale-[1.01]"
      >
        {loading ? (
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        ) : (
          <>
            <Send className="w-4 h-4" />
            <span>Send Inquiry</span>
          </>
        )}
      </button>
    </form>
  )
}

export default InquiryForm

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { api } from '../api/client'
import { useSpeechToText } from '../hooks/useVoice'
import Spinner from './Spinner'
import { useAuth } from '../context/AuthContext'

export default function TopicSearchBar({ size = 'lg', placeholder = 'Ask me anything — e.g. "Quantum Computing"' }) {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { user } = useAuth()
  const navigate = useNavigate()
  const { listening, startListening } = useSpeechToText()

  const handleSearch = async (e) => {
    e?.preventDefault()
    if (!query.trim()) return
    if (!user) { navigate('/login'); return }
    setLoading(true)
    setError('')
    try {
      const data = await api.post('/topics/', { title: query.trim() })
      navigate(`/content/topic/${data.id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleMic = () => {
    startListening((text) => setQuery(text))
  }

  const isLarge = size === 'lg'

  return (
    <div className="w-full">
      <form onSubmit={handleSearch} className="relative">
        <div className={`flex items-center gap-2 glass border border-slate-700 focus-within:border-emerald-500/60 rounded-2xl transition-all duration-200 ${isLarge ? 'px-5 py-4' : 'px-4 py-3'}`}>
          <svg className="w-5 h-5 text-slate-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={placeholder}
            className={`flex-1 bg-transparent text-slate-100 placeholder-slate-500 focus:outline-none ${isLarge ? 'text-lg' : 'text-base'}`}
            disabled={loading}
          />
          {/* Mic button */}
          <motion.button
            type="button"
            onClick={handleMic}
            whileTap={{ scale: 0.9 }}
            className={`shrink-0 p-2 rounded-xl transition-all duration-200 ${
              listening
                ? 'bg-red-500/20 text-red-400 animate-pulse'
                : 'text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10'
            }`}
            title="Voice input"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </motion.button>
          {/* Submit */}
          <motion.button
            type="submit"
            disabled={loading || !query.trim()}
            whileTap={{ scale: 0.97 }}
            className="shrink-0 btn-primary flex items-center gap-2"
          >
            {loading ? <Spinner size="sm" /> : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            )}
            <span className="hidden sm:inline">{loading ? 'Learning...' : 'Learn'}</span>
          </motion.button>
        </div>
      </form>
      {error && (
        <p className="mt-2 text-sm text-red-400 flex items-center gap-1.5">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
          </svg>
          {error}
        </p>
      )}
    </div>
  )
}

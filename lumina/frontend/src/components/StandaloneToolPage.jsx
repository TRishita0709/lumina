import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { api } from '../api/client'
import Spinner from './Spinner'
import TopicSearchBar from './TopicSearchBar'

/**
 * StandaloneToolPage
 * A generic page shell for /quiz, /flashcards, /roadmap, /flowchart.
 * Accepts:
 *   - title, icon, description
 *   - endpoint (POST)
 *   - responseKey (key in API response containing the data array)
 *   - renderResult (fn: data => JSX)
 */
export default function StandaloneToolPage({
  title,
  icon,
  description,
  endpoint,
  responseKey,
  renderResult,
  inputPlaceholder = 'Enter a topic to generate…',
}) {
  const [query, setQuery] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const generate = async () => {
    if (!query.trim()) return
    setLoading(true); setError(''); setResult(null)
    try {
      const data = await api.post(endpoint, { text: query.trim() })
      setResult(data[responseKey])
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="inline-flex w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 items-center justify-center text-4xl mb-4">
            {icon}
          </div>
          <h1 className="font-display text-4xl font-bold mb-3">{title}</h1>
          <p className="text-slate-400 max-w-md mx-auto">{description}</p>
        </motion.div>

        {/* Input */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card mb-8"
        >
          <div className="flex gap-3">
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && generate()}
              placeholder={inputPlaceholder}
              className="input-field"
              disabled={loading}
            />
            <motion.button
              onClick={generate}
              disabled={loading || !query.trim()}
              whileTap={{ scale: 0.97 }}
              className="btn-primary flex items-center gap-2 shrink-0"
            >
              {loading ? <><Spinner size="sm" /> Generating…</> : <>✨ Generate</>}
            </motion.button>
          </div>
          {error && <p className="mt-3 text-red-400 text-sm">{error}</p>}
        </motion.div>

        {/* Result */}
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="glass-card flex flex-col items-center gap-4 py-16 text-center"
            >
              <Spinner size="lg" />
              <p className="text-slate-400 text-sm">Generating {title}…</p>
              <p className="text-slate-600 text-xs font-mono">Powered by Groq Llama 3</p>
            </motion.div>
          )}
          {result && !loading && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {renderResult(result)}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  )
}

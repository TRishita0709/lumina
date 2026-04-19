import { useState } from 'react'
import { motion } from 'framer-motion'
import { api } from '../api/client'
import Spinner from './Spinner'

export default function GenerateButton({ endpoint, payload, onSuccess, label, icon }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleClick = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await api.post(endpoint, payload)
      onSuccess(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <motion.button
        onClick={handleClick}
        disabled={loading}
        whileTap={{ scale: 0.97 }}
        className="btn-ghost flex items-center gap-2 text-sm"
      >
        {loading ? <Spinner size="sm" /> : icon}
        {loading ? 'Generating…' : label}
      </motion.button>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  )
}

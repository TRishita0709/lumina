import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { api } from '../api/client'
import Spinner from './Spinner'
import { useAuth } from '../context/AuthContext'

export default function PDFUploader() {
  const [dragging, setDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef()
  const navigate = useNavigate()
  const { user } = useAuth()

  const handleFile = async (file) => {
    if (!file || !file.name.endsWith('.pdf')) {
      setError('Only PDF files are supported.')
      return
    }
    if (!user) { navigate('/login'); return }
    setLoading(true)
    setError('')
    const formData = new FormData()
    formData.append('file', file)
    try {
      const data = await api.upload('/upload-pdf/', formData)
      navigate(`/content/pdf/${data.id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <motion.div
        onClick={() => !loading && fileRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]) }}
        animate={{ borderColor: dragging ? '#10b981' : '#334155' }}
        className={`relative glass border-2 border-dashed rounded-2xl p-8 flex flex-col items-center gap-3 cursor-pointer transition-colors duration-200 ${
          dragging ? 'bg-emerald-500/5' : 'hover:border-slate-600'
        }`}
      >
        {loading ? (
          <div className="flex flex-col items-center gap-3">
            <Spinner size="lg" />
            <p className="text-slate-400 text-sm">Extracting &amp; analysing PDF…</p>
          </div>
        ) : (
          <>
            <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center">
              <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="text-center">
              <p className="text-slate-300 font-medium text-sm">Upload PDF to learn from it</p>
              <p className="text-slate-500 text-xs mt-1">Drag &amp; drop or click to browse</p>
            </div>
            <span className="text-xs font-mono text-slate-600 bg-slate-800 px-3 py-1 rounded-full">.pdf only</span>
          </>
        )}
      </motion.div>
      <input
        ref={fileRef}
        type="file"
        accept=".pdf"
        className="hidden"
        onChange={e => handleFile(e.target.files[0])}
      />
      {error && (
        <p className="mt-2 text-sm text-red-400">{error}</p>
      )}
    </div>
  )
}

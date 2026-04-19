import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import Spinner from '../components/Spinner'

const STAT_ICONS = {
  topics_count:     { icon: '🔍', label: 'Topics Searched',  color: 'emerald' },
  pdfs_count:       { icon: '📄', label: 'PDFs Uploaded',    color: 'teal'    },
  flashcards_count: { icon: '🗂️', label: 'Flashcards Made',  color: 'cyan'    },
  quizzes_count:    { icon: '📝', label: 'Quiz Questions',   color: 'sky'     },
}

const ACTIVITY_LABELS = {
  topic_search:      { label: 'Searched topic',    icon: '🔍' },
  pdf_upload:        { label: 'Uploaded PDF',      icon: '📄' },
  quiz_taken:        { label: 'Quiz generated',    icon: '📝' },
  flashcard_viewed:  { label: 'Flashcards made',   icon: '🗂️' },
  roadmap_viewed:    { label: 'Roadmap viewed',    icon: '🗺️' },
  flowchart_viewed:  { label: 'Flowchart viewed',  icon: '🔀' },
}

function timeAgo(ts) {
  const diff = (Date.now() - new Date(ts)) / 1000
  if (diff < 60)    return 'just now'
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

export default function Dashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/dashboard/')
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center pt-16">
      <Spinner size="lg" />
    </div>
  )

  if (error) return (
    <div className="min-h-screen flex items-center justify-center pt-16 px-4">
      <div className="glass-card text-center">
        <p className="text-red-400">{error}</p>
      </div>
    </div>
  )

  const { stats, recent_topics, recent_pdfs, recent_activity } = data

  return (
    <main className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <h1 className="font-display text-4xl font-bold mb-2">
            Hey, {user?.first_name || user?.username} 👋
          </h1>
          <p className="text-slate-400">Here's your learning overview</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {Object.entries(STAT_ICONS).map(([key, { icon, label }], i) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="glass-card text-center"
            >
              <span className="text-3xl block mb-2">{icon}</span>
              <p className="font-display text-3xl font-bold text-emerald-400">{stats[key]}</p>
              <p className="text-slate-400 text-sm mt-1">{label}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Topics */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card"
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display font-semibold text-lg">Recent Topics</h2>
              <Link to="/" className="text-emerald-400 text-sm hover:text-emerald-300">+ New</Link>
            </div>
            {recent_topics.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-6">No topics yet. Search something!</p>
            ) : (
              <ul className="space-y-2">
                {recent_topics.map(t => (
                  <li key={t.id}>
                    <Link
                      to={`/content/topic/${t.id}`}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-800/50 transition-colors group"
                    >
                      <span className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                        🔍
                      </span>
                      <div className="min-w-0">
                        <p className="text-slate-300 text-sm font-medium truncate group-hover:text-emerald-400 transition-colors">{t.title}</p>
                        <p className="text-slate-600 text-xs">{timeAgo(t.created_at)}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>

          {/* Recent PDFs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28 }}
            className="glass-card"
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display font-semibold text-lg">Recent PDFs</h2>
              <Link to="/" className="text-emerald-400 text-sm hover:text-emerald-300">+ Upload</Link>
            </div>
            {recent_pdfs.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-6">No PDFs yet. Upload one!</p>
            ) : (
              <ul className="space-y-2">
                {recent_pdfs.map(p => (
                  <li key={p.id}>
                    <Link
                      to={`/content/pdf/${p.id}`}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-800/50 transition-colors group"
                    >
                      <span className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center shrink-0">
                        📄
                      </span>
                      <div className="min-w-0">
                        <p className="text-slate-300 text-sm font-medium truncate group-hover:text-emerald-400 transition-colors">{p.filename}</p>
                        <p className="text-slate-600 text-xs">{timeAgo(p.created_at)}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>

          {/* Activity Feed */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.36 }}
            className="glass-card"
          >
            <h2 className="font-display font-semibold text-lg mb-5">Recent Activity</h2>
            {recent_activity.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-6">No activity yet.</p>
            ) : (
              <ul className="space-y-3">
                {recent_activity.map(a => {
                  const meta = ACTIVITY_LABELS[a.activity_type] || { label: a.activity_type, icon: '⚡' }
                  return (
                    <li key={a.id} className="flex items-start gap-3">
                      <span className="text-lg shrink-0 mt-0.5">{meta.icon}</span>
                      <div>
                        <p className="text-slate-300 text-sm">{a.description || meta.label}</p>
                        <p className="text-slate-600 text-xs">{timeAgo(a.timestamp)}</p>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </motion.div>
        </div>

        {/* Quick actions */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4"
        >
          {[
            { to: '/quiz',       icon: '📝', label: 'Take a Quiz'     },
            { to: '/flashcards', icon: '🗂️', label: 'Flashcards'      },
            { to: '/roadmap',    icon: '🗺️', label: 'Build Roadmap'   },
            { to: '/flowchart',  icon: '🔀', label: 'Make Flowchart'  },
          ].map(({ to, icon, label }) => (
            <Link
              key={to}
              to={to}
              className="glass border border-slate-800 hover:border-emerald-500/30 rounded-2xl p-4 text-center group transition-all duration-200 hover:bg-emerald-500/5"
            >
              <span className="text-2xl block mb-2">{icon}</span>
              <span className="text-sm text-slate-400 group-hover:text-emerald-400 font-medium transition-colors">{label}</span>
            </Link>
          ))}
        </motion.div>
      </div>
    </main>
  )
}

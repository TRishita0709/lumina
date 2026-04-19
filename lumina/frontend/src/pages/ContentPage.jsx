import ReactMarkdown from 'react-markdown'
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { api } from '../api/client'
import Spinner from '../components/Spinner'
import { useTextToSpeech } from '../hooks/useVoice'

const TABS = ['Summary', 'Flashcards', 'Quiz', 'Flowchart', 'Roadmap']

const TAB_ENDPOINTS = {
  Summary:    { endpoint: '/generate-summary/',    key: 'summary'    },
  Flashcards: { endpoint: '/generate-flashcards/', key: 'flashcards' },
  Quiz:       { endpoint: '/generate-quiz/',       key: 'questions'  },
  Flowchart:  { endpoint: '/generate-flowchart/',  key: 'steps'      },
  Roadmap:    { endpoint: '/generate-roadmap/',    key: 'steps'      },
}

const MD_COMPONENTS = {
  h1:         ({ node, ...props }) => <h1 className="font-display text-2xl font-bold text-slate-100 mt-6 mb-3" {...props} />,
  h2:         ({ node, ...props }) => <h2 className="font-display text-xl font-semibold text-slate-100 mt-5 mb-2" {...props} />,
  h3:         ({ node, ...props }) => <h3 className="font-display text-lg font-semibold text-slate-200 mt-4 mb-2" {...props} />,
  p:          ({ node, ...props }) => <p className="text-slate-300 leading-relaxed mb-4" {...props} />,
  ul:         ({ node, ...props }) => <ul className="space-y-2 mb-4" {...props} />,
  ol:         ({ node, ...props }) => <ol className="space-y-2 mb-4 ml-4 list-decimal" {...props} />,
  li:         ({ node, ...props }) => (
    <li className="flex gap-2 text-slate-300 leading-relaxed">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0" />
      <span {...props} />
    </li>
  ),
  strong:     ({ node, ...props }) => <strong className="text-slate-100 font-semibold" {...props} />,
  code:       ({ node, ...props }) => <code className="font-mono text-emerald-400 bg-slate-800 px-1.5 py-0.5 rounded text-sm" {...props} />,
  blockquote: ({ node, ...props }) => <blockquote className="border-l-2 border-emerald-500/40 pl-4 text-slate-400 italic my-4" {...props} />,
}

function DiffBadge({ diff }) {
  const d = (diff || '').toLowerCase()
  const cls = d.includes('adv') ? 'badge-advanced' : d.includes('inter') ? 'badge-intermediate' : 'badge-beginner'
  return <span className={`badge ${cls}`}>{diff || 'Beginner'}</span>
}

function SummaryTab({ content, speak, speaking, stop }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-2">
        <button
          onClick={() => speaking ? stop() : speak(content)}
          className={`flex items-center gap-2 text-sm px-4 py-2 rounded-xl border transition-all ${
            speaking
              ? 'border-red-500/40 text-red-400 bg-red-500/10'
              : 'border-slate-700 text-slate-400 hover:text-emerald-400 hover:border-emerald-500/40'
          }`}
        >
          {speaking ? '⏹ Stop' : '🔊 Listen'}
        </button>
      </div>
      <ReactMarkdown components={MD_COMPONENTS}>{content}</ReactMarkdown>
    </div>
  )
}

function FlashcardsTab({ cards }) {
  const [flipped, setFlipped] = useState({})
  const [current, setCurrent] = useState(0)
  const toggle = (i) => setFlipped(f => ({ ...f, [i]: !f[i] }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between text-sm text-slate-500 mb-2">
        <span>Card {current + 1} of {cards.length}</span>
        <div className="flex gap-2">
          <button onClick={() => setCurrent(c => Math.max(0, c - 1))} className="btn-ghost text-xs py-1.5 px-3">← Prev</button>
          <button onClick={() => setCurrent(c => Math.min(cards.length - 1, c + 1))} className="btn-ghost text-xs py-1.5 px-3">Next →</button>
        </div>
      </div>
      <div onClick={() => toggle(current)} className="cursor-pointer select-none" style={{ perspective: '1000px' }}>
        <motion.div
          animate={{ rotateY: flipped[current] ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          style={{ transformStyle: 'preserve-3d', position: 'relative', minHeight: 220 }}
        >
          <div className="absolute inset-0 glass border border-slate-700 rounded-2xl flex flex-col items-center justify-center p-8 text-center" style={{ backfaceVisibility: 'hidden' }}>
            <span className="text-xs font-mono text-slate-600 mb-4 uppercase tracking-widest">Question</span>
            <p className="font-display text-xl text-slate-100 leading-snug">{cards[current].question}</p>
            <span className="text-xs text-slate-600 mt-6">Click to reveal answer</span>
          </div>
          <div className="absolute inset-0 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex flex-col items-center justify-center p-8 text-center" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
            <span className="text-xs font-mono text-emerald-600 mb-4 uppercase tracking-widest">Answer</span>
            <p className="text-emerald-100 leading-relaxed">{cards[current].answer}</p>
          </div>
        </motion.div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
        {cards.map((c, i) => (
          <button key={i} onClick={() => { setCurrent(i); setFlipped({}) }}
            className={`text-left glass border rounded-xl px-3 py-2.5 text-sm transition-all ${i === current ? 'border-emerald-500/40 text-emerald-300' : 'border-slate-800 text-slate-500 hover:text-slate-300'}`}>
            <span className="font-mono text-xs text-slate-600 block mb-0.5">#{i + 1}</span>
            <span className="line-clamp-2">{c.question}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function QuizTab({ questions }) {
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const score = submitted ? questions.filter((q, i) => answers[i] === q.correct_answer).length : 0

  return (
    <div className="space-y-6">
      {submitted && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="glass border border-emerald-500/30 rounded-2xl p-5 flex items-center gap-4">
          <span className="text-4xl">🎯</span>
          <div>
            <p className="font-display text-xl font-semibold">Score: {score}/{questions.length}</p>
            <p className="text-slate-400 text-sm">{score === questions.length ? 'Perfect! 🎉' : score >= questions.length / 2 ? 'Good job! Keep going.' : 'Keep practising!'}</p>
          </div>
          <button onClick={() => { setAnswers({}); setSubmitted(false) }} className="btn-ghost ml-auto text-sm">Retry</button>
        </motion.div>
      )}
      {questions.map((q, i) => (
        <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="glass-card">
          <p className="font-medium text-slate-200 mb-4">
            <span className="font-mono text-emerald-400 text-sm mr-2">Q{i + 1}.</span>{q.question}
          </p>
          <div className="space-y-2">
            {q.options.map((opt) => {
              const selected = answers[i] === opt
              const correct  = submitted && opt === q.correct_answer
              const wrong    = submitted && selected && opt !== q.correct_answer
              return (
                <button key={opt} disabled={submitted} onClick={() => !submitted && setAnswers(a => ({ ...a, [i]: opt }))}
                  className={`w-full text-left px-4 py-3 rounded-xl text-sm border transition-all duration-200 ${
                    correct ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300'
                    : wrong ? 'border-red-500 bg-red-500/10 text-red-300'
                    : selected ? 'border-emerald-500/50 bg-emerald-500/5 text-emerald-300'
                    : 'border-slate-700 text-slate-300 hover:border-slate-600'}`}>
                  {opt}
                </button>
              )
            })}
          </div>
          {submitted && q.explanation && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
              className="mt-3 px-4 py-3 bg-slate-800/50 rounded-xl text-sm text-slate-400">
              💡 {q.explanation}
            </motion.div>
          )}
        </motion.div>
      ))}
      {!submitted && Object.keys(answers).length === questions.length && (
        <button onClick={() => setSubmitted(true)} className="btn-primary w-full py-3 text-base">Submit Quiz</button>
      )}
    </div>
  )
}

function FlowchartTab({ steps }) {
  return (
    <div className="relative">
      <div className="absolute left-[28px] top-0 bottom-0 w-0.5 bg-gradient-to-b from-emerald-500/50 via-emerald-500/20 to-transparent" />
      <div className="space-y-4">
        {steps.map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }} className="flex gap-5 relative">
            <div className="w-14 h-14 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0 font-display font-bold text-emerald-400 text-lg z-10">{i + 1}</div>
            <div className="glass border border-slate-800 rounded-2xl p-4 flex-1">
              <p className="font-display font-semibold text-slate-100 mb-1">{s.step}</p>
              <p className="text-slate-400 text-sm leading-relaxed">{s.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function RoadmapTab({ steps }) {
  return (
    <div className="space-y-4">
      {steps.map((s, i) => (
        <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} className="glass-card flex gap-4">
          <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-mono text-emerald-400 font-bold text-sm shrink-0">
            {String(i + 1).padStart(2, '0')}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 flex-wrap mb-2">
              <p className="font-display font-semibold text-slate-100">{s.title}</p>
              <div className="flex gap-2 items-center shrink-0">
                <DiffBadge diff={s.difficulty} />
                {s.time_estimate && <span className="badge bg-slate-800 text-slate-400">⏱ {s.time_estimate}</span>}
              </div>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">{s.description}</p>
          </div>
        </motion.div>
      ))}
    </div>
  )
}

export default function ContentPage() {
  const { type, id } = useParams()
  const navigate = useNavigate()
  const [content, setContent]       = useState(null)
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState('')
  const [activeTab, setActiveTab]   = useState('Summary')
  const [tabData, setTabData]       = useState({})
  const [tabLoading, setTabLoading] = useState({})
  const { speaking, speak, stop }   = useTextToSpeech()

  const isPdf      = type === 'pdf'
  const endpoint   = isPdf ? `/pdfs/${id}/` : `/topics/${id}/`
  const payloadKey = isPdf ? 'pdf_id' : 'topic_id'

  useEffect(() => {
    api.get(endpoint)
      .then(data => {
        setContent(data)
        const pre = {}
        if (data.summary?.content)        pre['Summary']    = data.summary.content
        if (data.flashcards?.length)      pre['Flashcards'] = data.flashcards
        if (data.quiz_questions?.length)  pre['Quiz']       = data.quiz_questions
        if (data.flowchart_steps?.length) pre['Flowchart']  = data.flowchart_steps
        if (data.roadmap_steps?.length)   pre['Roadmap']    = data.roadmap_steps
        setTabData(pre)
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [endpoint])

  const generateTab = async (tab) => {
    if (tabData[tab] || tabLoading[tab]) return
    setTabLoading(l => ({ ...l, [tab]: true }))
    try {
      const { endpoint: ep, key } = TAB_ENDPOINTS[tab]
      const res = await api.post(ep, { [payloadKey]: parseInt(id) })
      setTabData(d => ({ ...d, [tab]: res[key] }))
    } catch (e) {
      alert('Generation failed: ' + e.message)
    } finally {
      setTabLoading(l => ({ ...l, [tab]: false }))
    }
  }

  const handleTab = (tab) => { setActiveTab(tab); generateTab(tab) }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center pt-16">
      <div className="text-center"><Spinner size="lg" /><p className="text-slate-400 mt-4 text-sm">Loading content…</p></div>
    </div>
  )

  if (error) return (
    <div className="min-h-screen flex items-center justify-center pt-16 px-4">
      <div className="glass-card text-center max-w-md">
        <p className="text-red-400 mb-4">{error}</p>
        <button onClick={() => navigate(-1)} className="btn-ghost">Go back</button>
      </div>
    </div>
  )

  const title = isPdf ? content.filename : content.title

  return (
    <main className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-slate-500 hover:text-slate-300 text-sm mb-4 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-2xl shrink-0">
              {isPdf ? '📄' : '🔍'}
            </div>
            <div>
              <h1 className="font-display text-3xl font-bold text-slate-100 leading-tight mb-1">{title}</h1>
              <p className="text-slate-500 text-sm font-mono">{isPdf ? 'PDF Document' : 'Topic'}</p>
            </div>
          </div>
        </motion.div>

        {/* ✅ Topic content rendered as Markdown — no more stars */}
        {!isPdf && content.content && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card mb-8">
            <ReactMarkdown components={MD_COMPONENTS}>{content.content}</ReactMarkdown>
          </motion.div>
        )}

        {/* Tabs */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <div className="flex gap-2 mb-6 flex-wrap">
            {TABS.map(tab => (
              <button key={tab} onClick={() => handleTab(tab)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${activeTab === tab ? 'tab-active' : 'tab-inactive'}`}>
                {tabLoading[tab] && <Spinner size="sm" />}
                {tab}
                {tabData[tab] && !tabLoading[tab] && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              {tabLoading[activeTab] ? (
                <div className="glass-card flex flex-col items-center justify-center gap-4 py-16">
                  <Spinner size="lg" />
                  <p className="text-slate-400 text-sm">Generating {activeTab}…</p>
                </div>
              ) : !tabData[activeTab] ? (
                <div className="glass-card text-center py-16">
                  <p className="text-slate-400 mb-4">Click to generate {activeTab}</p>
                  <button onClick={() => generateTab(activeTab)} className="btn-primary">Generate {activeTab}</button>
                </div>
              ) : activeTab === 'Summary'    ? <SummaryTab    content={tabData.Summary} speak={speak} speaking={speaking} stop={stop} />
                : activeTab === 'Flashcards' ? <FlashcardsTab cards={tabData.Flashcards} />
                : activeTab === 'Quiz'       ? <QuizTab       questions={tabData.Quiz} />
                : activeTab === 'Flowchart'  ? <FlowchartTab  steps={tabData.Flowchart} />
                :                             <RoadmapTab     steps={tabData.Roadmap} />
              }
            </motion.div>
          </AnimatePresence>
        </motion.div>

      </div>
    </main>
  )
}

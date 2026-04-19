import { motion } from 'framer-motion'
import StandaloneToolPage from '../components/StandaloneToolPage'

function DiffBadge({ diff }) {
  const d = (diff || '').toLowerCase()
  const cls = d.includes('adv') ? 'badge-advanced' : d.includes('inter') ? 'badge-intermediate' : 'badge-beginner'
  return <span className={`badge ${cls}`}>{diff || 'Beginner'}</span>
}

function RoadmapResult({ steps }) {
  return (
    <div className="space-y-4">
      {steps.map((s, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.07 }}
          className="relative flex gap-5"
        >
          {/* Connector line */}
          {i < steps.length - 1 && (
            <div className="absolute left-5 top-14 bottom-0 w-0.5 bg-gradient-to-b from-emerald-500/40 to-transparent" />
          )}
          {/* Step number */}
          <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center font-display font-bold text-emerald-400 shrink-0 z-10">
            {i + 1}
          </div>
          {/* Content */}
          <div className="glass-card flex-1 !p-5">
            <div className="flex items-start justify-between gap-3 mb-2 flex-wrap">
              <h3 className="font-display font-semibold text-slate-100 text-lg">{s.title}</h3>
              <div className="flex gap-2 items-center flex-wrap">
                <DiffBadge diff={s.difficulty} />
                {s.time_estimate && (
                  <span className="badge bg-slate-800 text-slate-400 font-mono">⏱ {s.time_estimate}</span>
                )}
              </div>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">{s.description}</p>
          </div>
        </motion.div>
      ))}
    </div>
  )
}

export default function RoadmapPage() {
  return (
    <StandaloneToolPage
      title="Learning Roadmap"
      icon="🗺️"
      description="Get a personalised step-by-step learning roadmap for any skill, with difficulty levels and time estimates."
      endpoint="/generate-roadmap/"
      responseKey="steps"
      inputPlaceholder="e.g. Become a full-stack developer, Learn machine learning…"
      renderResult={(steps) => <RoadmapResult steps={steps} />}
    />
  )
}

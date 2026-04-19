import { motion } from 'framer-motion'
import StandaloneToolPage from '../components/StandaloneToolPage'

function FlowchartResult({ steps }) {
  return (
    <div className="relative">
      {/* Vertical guide line */}
      <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-gradient-to-b from-emerald-500/60 via-emerald-500/20 to-transparent pointer-events-none" />

      <div className="space-y-4">
        {steps.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.07 }}
            className="flex gap-5 items-start"
          >
            {/* Node */}
            <div className="relative z-10 w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <span className="font-display font-bold text-emerald-400">{i + 1}</span>
            </div>

            {/* Card */}
            <div className="flex-1 glass border border-slate-800 hover:border-emerald-500/20 rounded-2xl p-5 transition-colors duration-200">
              <h3 className="font-display font-semibold text-slate-100 mb-1.5">{s.step}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{s.description}</p>
            </div>
          </motion.div>
        ))}

        {/* End node */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: steps.length * 0.07 + 0.1 }}
          className="flex gap-5 items-center pl-2.5"
        >
          <div className="w-9 h-9 rounded-full bg-emerald-500 flex items-center justify-center text-slate-950 font-bold shrink-0 glow-emerald">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="text-emerald-400 font-medium text-sm">Process Complete</p>
        </motion.div>
      </div>
    </div>
  )
}

export default function FlowchartPage() {
  return (
    <StandaloneToolPage
      title="Process Flowchart"
      icon="🔀"
      description="Visualise any process, concept, or workflow as a clear step-by-step flowchart."
      endpoint="/generate-flowchart/"
      responseKey="steps"
      inputPlaceholder="e.g. How DNS resolution works, Git branching strategy…"
      renderResult={(steps) => <FlowchartResult steps={steps} />}
    />
  )
}

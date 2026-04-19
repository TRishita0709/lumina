import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import StandaloneToolPage from '../components/StandaloneToolPage'

function FlashcardsResult({ cards }) {
  const [current, setCurrent] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState(new Set())

  const next = (markKnown = false) => {
    if (markKnown) setKnown(s => new Set([...s, current]))
    setFlipped(false)
    setTimeout(() => setCurrent(c => (c + 1) % cards.length), 150)
  }

  const card = cards[current]

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-emerald-500 rounded-full"
            animate={{ width: `${(known.size / cards.length) * 100}%` }}
          />
        </div>
        <span className="text-sm text-slate-400 font-mono shrink-0">{known.size}/{cards.length} known</span>
      </div>

      {/* Card */}
      <div onClick={() => setFlipped(f => !f)} className="cursor-pointer" style={{ perspective: '1200px' }}>
        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 250, damping: 28 }}
          style={{ transformStyle: 'preserve-3d', minHeight: 240, position: 'relative' }}
        >
          {/* Front */}
          <div
            className="absolute inset-0 glass border border-slate-700 rounded-2xl flex flex-col items-center justify-center p-10 text-center"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <span className="text-xs font-mono text-slate-600 tracking-widest uppercase mb-5">Question</span>
            <p className="font-display text-2xl text-slate-100 leading-snug">{card.question}</p>
            <span className="text-xs text-slate-600 mt-8">Tap to reveal</span>
          </div>
          {/* Back */}
          <div
            className="absolute inset-0 bg-emerald-950/40 border border-emerald-500/30 rounded-2xl flex flex-col items-center justify-center p-10 text-center"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          >
            <span className="text-xs font-mono text-emerald-600 tracking-widest uppercase mb-5">Answer</span>
            <p className="text-emerald-100 text-lg leading-relaxed">{card.answer}</p>
          </div>
        </motion.div>
      </div>

      {/* Controls */}
      <div className="flex gap-3">
        <button
          onClick={() => next(false)}
          className="flex-1 btn-ghost py-3 flex items-center justify-center gap-2"
        >
          <span>😅</span> Still learning
        </button>
        <button
          onClick={() => next(true)}
          className="flex-1 btn-primary py-3 flex items-center justify-center gap-2"
        >
          <span>✅</span> Got it!
        </button>
      </div>

      {/* Card indicator dots */}
      <div className="flex gap-1.5 justify-center flex-wrap pt-1">
        {cards.map((_, i) => (
          <button
            key={i}
            onClick={() => { setCurrent(i); setFlipped(false) }}
            className={`w-2 h-2 rounded-full transition-all duration-200 ${
              i === current ? 'bg-emerald-400 w-5' : known.has(i) ? 'bg-emerald-800' : 'bg-slate-700'
            }`}
          />
        ))}
      </div>
    </div>
  )
}

export default function FlashcardsPage() {
  return (
    <StandaloneToolPage
      title="AI Flashcard Maker"
      icon="🗂️"
      description="Generate a smart deck of flashcards from any topic. Click cards to flip and track what you know."
      endpoint="/generate-flashcards/"
      responseKey="flashcards"
      inputPlaceholder="e.g. Mitosis and Meiosis, JavaScript closures…"
      renderResult={(cards) => <FlashcardsResult cards={cards} />}
    />
  )
}

import { useState } from 'react'
import { motion } from 'framer-motion'
import StandaloneToolPage from '../components/StandaloneToolPage'

function QuizResult({ questions }) {
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const score = questions.filter((q, i) => answers[i] === q.correct_answer).length

  return (
    <div className="space-y-5">
      {submitted && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass border border-emerald-500/30 rounded-2xl p-5 flex items-center gap-4 mb-6"
        >
          <span className="text-5xl">🎯</span>
          <div>
            <p className="font-display text-2xl font-bold">{score}/{questions.length}</p>
            <p className="text-slate-400 text-sm">
              {score === questions.length ? '🎉 Perfect score!' : score >= questions.length / 2 ? '👍 Good job!' : '📚 Keep practising'}
            </p>
          </div>
          <button onClick={() => { setAnswers({}); setSubmitted(false) }} className="btn-ghost ml-auto">Retry</button>
        </motion.div>
      )}

      {questions.map((q, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="glass-card"
        >
          <p className="font-medium text-slate-100 mb-4">
            <span className="font-mono text-emerald-400 mr-2">Q{i + 1}.</span>
            {q.question}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {q.options.map((opt) => {
              const selected = answers[i] === opt
              const correct = submitted && opt === q.correct_answer
              const wrong   = submitted && selected && opt !== q.correct_answer
              return (
                <button
                  key={opt}
                  disabled={submitted}
                  onClick={() => !submitted && setAnswers(a => ({ ...a, [i]: opt }))}
                  className={`text-left px-4 py-3 rounded-xl text-sm border transition-all duration-200 ${
                    correct ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300'
                    : wrong  ? 'border-red-500 bg-red-500/10 text-red-300'
                    : selected ? 'border-emerald-500/50 bg-emerald-500/5 text-emerald-300'
                    : 'border-slate-700 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {opt}
                </button>
              )
            })}
          </div>
          {submitted && q.explanation && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-3 px-4 py-3 bg-slate-800/50 rounded-xl text-sm text-slate-400"
            >
              💡 {q.explanation}
            </motion.div>
          )}
        </motion.div>
      ))}

      {!submitted && Object.keys(answers).length === questions.length && (
        <motion.button
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={() => setSubmitted(true)}
          className="btn-primary w-full py-3 text-base"
        >
          Submit Quiz
        </motion.button>
      )}
    </div>
  )
}

export default function QuizPage() {
  return (
    <StandaloneToolPage
      title="AI Quiz Generator"
      icon="📝"
      description="Enter any topic and Lumina will generate a 10-question multiple-choice quiz to test your knowledge."
      endpoint="/generate-quiz/"
      responseKey="questions"
      inputPlaceholder="e.g. The French Revolution, Python decorators…"
      renderResult={(questions) => <QuizResult questions={questions} />}
    />
  )
}

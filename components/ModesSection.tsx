'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'

const modes = [
  {
    id: 'research',
    badge: 'RESEARCH MODE',
    title: 'Deep Analysis',
    description: 'Uncover insights hidden in your documents with AI-powered research analysis.',
    features: [
      'Key findings extraction',
      'Context-aware insights',
      'Conclusions & recommendations',
      'Multi-turn conversation memory',
    ],
    color: 'accent',
    icon: (
      <svg className="h-10 w-10 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
      </svg>
    ),
  },
  {
    id: 'study',
    badge: 'STUDY MODE',
    title: 'Smart Studying',
    description: 'Turn any document into study materials — MCQs, flashcards, and revision notes.',
    features: [
      'MCQ generation',
      'Flashcards (Q&A format)',
      'Short & long answer questions',
      'Structured revision notes',
    ],
    color: 'accent',
    icon: (
      <svg className="h-10 w-10 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
      </svg>
    ),
  },
]

export function ModesSection() {
  const [activeMode, setActiveMode] = useState<string | null>(null)

  return (
    <section id="features" className="relative flex min-h-screen items-center overflow-hidden px-6 py-24">
      <div className="absolute right-0 top-1/2 h-72 w-72 -translate-y-1/2 translate-x-1/2 rounded-full bg-gradient-to-l from-accent/5 to-transparent blur-3xl" />

      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16 text-center"
        >
          <span className="mb-3 inline-block text-xs font-medium uppercase tracking-widest text-muted">
            Modes
          </span>
          <h2 className="font-serif text-3xl font-bold text-primary md:text-4xl">
            Two ways to work with your <span className="italic text-accent">documents.</span>
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-muted">
            Switch between Research for deep analysis and Study for active learning.
          </p>
        </motion.div>

        <div className="grid gap-8 md:grid-cols-2">
          {modes.map((mode, i) => {
            const isActive = activeMode === mode.id

            return (
              <motion.div
                key={mode.badge}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                onMouseEnter={() => setActiveMode(mode.id)}
                onMouseLeave={() => setActiveMode(null)}
                className={`group relative cursor-default rounded-xl border bg-surface p-8 shadow-sm transition-all duration-300 ${
                  isActive
                    ? 'border-accent/40 shadow-md -translate-y-0.5'
                    : 'border-border hover:border-accent/20 hover:-translate-y-0.5 hover:shadow-md'
                }`}
              >
                <div className={`absolute inset-0 rounded-xl bg-gradient-to-br from-accent/[0.02] to-transparent opacity-0 transition-opacity duration-300 ${
                  isActive ? 'opacity-100' : 'group-hover:opacity-60'
                }`} />

                <div className="relative">
                  <span className="mb-3 inline-block text-xs font-medium uppercase tracking-widest text-muted">
                    {mode.badge}
                  </span>
                  <div className={`mb-4 transition-transform duration-300 ${isActive ? 'scale-110' : ''}`}>
                    {mode.icon}
                  </div>
                  <h3 className="mb-3 text-xl font-bold text-primary">{mode.title}</h3>
                  <p className="mb-6 text-sm leading-relaxed text-muted">{mode.description}</p>
                  <ul className="space-y-2.5">
                    {mode.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2.5 text-sm text-primary">
                        <span className={`flex h-5 w-5 items-center justify-center rounded-full transition-colors duration-300 ${
                          isActive ? 'bg-accent text-white' : 'bg-accent/10 text-accent'
                        }`}>
                          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                          </svg>
                        </span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

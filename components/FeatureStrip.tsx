'use client'

import { motion } from 'framer-motion'

const chips = [
  'PDF & DOCX Support',
  'Research Mode',
  'Study Mode',
  'Semantic Search',
  'AI Chat',
]

export function FeatureStrip() {
  return (
    <section className="overflow-hidden border-y border-border py-6">
      <div className="mx-auto flex max-w-4xl flex-wrap justify-center gap-3 px-6">
        {chips.map((chip, i) => (
          <motion.span
            key={chip}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium text-muted"
          >
            {chip}
          </motion.span>
        ))}
      </div>
    </section>
  )
}

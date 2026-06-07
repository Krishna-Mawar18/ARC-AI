'use client'

import { motion } from 'framer-motion'
import { useAuthContext } from '@/components/AuthProvider'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
}

export function HeroSection() {
  const { signIn } = useAuthContext()

  return (
    <section className="relative overflow-hidden px-6 pb-24 pt-32 md:pt-40">
      <div className="mx-auto max-w-7xl">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="max-w-xl"
          >
            <span className="mb-4 inline-block rounded-full bg-accent/10 px-3 py-1 text-xs font-medium uppercase tracking-wider text-accent">
              AI Research Platform
            </span>
            <h1 className="font-serif text-4xl font-bold leading-tight text-primary md:text-5xl lg:text-6xl">
              Transform Documents into{' '}
              <span className="italic text-accent">Knowledge.</span>
            </h1>
            <p className="mt-4 text-lg text-muted">
              Upload PDFs and DOCX files, ask questions, generate summaries,
              and uncover insights — powered by AI.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <button
                onClick={signIn}
                className="rounded-lg bg-accent px-6 py-3 text-sm font-medium text-white transition-all hover:bg-accent-hover hover:shadow-md"
              >
                Get Started Free
              </button>
              <a
                href="#how-it-works"
                className="rounded-lg border border-border px-6 py-3 text-sm font-medium text-primary transition-all hover:bg-gray-50"
              >
                See How It Works
              </a>
            </div>
          </motion.div>

          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0, scale: 0.95 },
              visible: { opacity: 1, scale: 1, transition: { duration: 0.8, delay: 0.2 } },
            }}
            className="hidden md:block"
          >
            <div className="relative flex items-center justify-center">
              <div className="h-[400px] w-[400px] rounded-full bg-gradient-to-br from-accent/10 to-accent/5 blur-3xl" />
              <div className="absolute grid grid-cols-3 gap-3">
                {['PDF', 'DOCX', 'AI', 'RAG', 'QA', 'Notes'].map(
                  (label) => (
                    <div
                      key={label}
                      className="flex items-center justify-center rounded-xl border border-border bg-surface px-4 py-3 text-sm font-medium text-primary shadow-sm"
                    >
                      {label}
                    </div>
                  )
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

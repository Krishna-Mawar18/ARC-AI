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
    <section className="relative flex min-h-screen items-center overflow-hidden px-6 pt-24 pb-16">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-[500px] w-[500px] rounded-full bg-gradient-to-br from-accent/8 to-transparent blur-3xl" />
        <div className="absolute -bottom-32 -right-32 h-[400px] w-[400px] rounded-full bg-gradient-to-tl from-accent/5 to-transparent blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl">
        <div className="grid items-center gap-16 md:grid-cols-2">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="max-w-xl"
          >
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="mb-4 inline-block rounded-full bg-accent/10 px-3 py-1 text-xs font-medium uppercase tracking-wider text-accent"
            >
              AI Research Platform
            </motion.span>
            <h1 className="font-serif text-5xl font-bold leading-tight text-primary md:text-6xl">
              Transform Documents into{' '}
              <span className="italic text-accent">Knowledge.</span>
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-muted">
              Upload PDFs and DOCX files, ask questions, generate summaries,
              and uncover insights — powered by AI.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <motion.button
                onClick={signIn}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="rounded-lg bg-accent px-6 py-3 text-sm font-medium text-white shadow-sm transition-all hover:bg-accent-hover hover:shadow-md"
              >
                Get Started Free
              </motion.button>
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
              hidden: { opacity: 0, y: 30 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.8, delay: 0.3 } },
            }}
            className="relative hidden md:block"
          >
            <div className="relative mx-auto w-full max-w-md">
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xl"
              >
                <div className="flex items-center gap-2 border-b border-border bg-gray-50 px-4 py-3">
                  <div className="flex gap-1.5">
                    <div className="h-3 w-3 rounded-full bg-red-400" />
                    <div className="h-3 w-3 rounded-full bg-yellow-400" />
                    <div className="h-3 w-3 rounded-full bg-green-400" />
                  </div>
                  <span className="ml-2 text-xs font-medium text-muted">ARC — Research Mode</span>
                </div>
                <div className="space-y-4 px-5 py-4">
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                    className="flex justify-start"
                  >
                    <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-gray-100 px-4 py-3">
                      <p className="text-sm text-primary">Upload your research paper and I&apos;ll help you analyze it.</p>
                    </div>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.9 }}
                    className="flex justify-end"
                  >
                    <div className="max-w-[85%] rounded-2xl rounded-br-md bg-accent px-4 py-3">
                      <p className="text-sm text-white">Extract the key findings from this paper on quantum computing.</p>
                    </div>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.2 }}
                    className="flex justify-start"
                  >
                    <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-gray-100 px-4 py-3">
                      <p className="text-sm text-primary">
                        <span className="font-semibold">Key Findings:</span> The paper demonstrates a 3x improvement in quantum error correction using surface codes...
                      </p>
                      <div className="mt-2 flex items-center gap-1.5">
                        <div className="flex items-center gap-1 rounded-md border border-border bg-white px-2 py-1">
                          <span className="text-[10px] font-medium text-muted">View Summary</span>
                        </div>
                        <div className="flex items-center gap-1 rounded-md border border-border bg-white px-2 py-1">
                          <span className="text-[10px] font-medium text-muted">Generate Flashcards</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                  <div className="flex items-center gap-2 rounded-xl border border-border bg-gray-50 px-4 py-2.5">
                    <div className="h-2 w-2 animate-pulse rounded-full bg-accent" />
                    <span className="text-xs text-muted">Ask anything about your document...</span>
                  </div>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                className="absolute -bottom-6 -right-6 -z-10 h-48 w-48 rounded-2xl border border-border bg-surface p-4 shadow-lg"
              >
                <div className="mb-3 flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-green-400" />
                  <span className="text-xs font-medium text-muted">Documents</span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 rounded-lg bg-gray-50 p-2">
                    <svg className="h-4 w-4 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                    </svg>
                    <span className="truncate text-xs text-primary">quantum_paper.pdf</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-gray-50 p-2">
                    <svg className="h-4 w-4 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                    </svg>
                    <span className="truncate text-xs text-primary">lecture_notes.docx</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

'use client'

import { motion } from 'framer-motion'
import { useAuthContext } from '@/components/AuthProvider'

export function CtaSection() {
  const { signIn } = useAuthContext()

  return (
    <section className="bg-primary px-6 py-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mx-auto max-w-2xl text-center"
      >
        <h2 className="font-serif text-3xl font-bold text-white md:text-4xl">
          Ready to study <span className="italic text-accent-hover">smarter?</span>
        </h2>
        <p className="mt-4 text-gray-300">
          Join ARC and transform the way you work with documents.
        </p>
        <button
          onClick={signIn}
          className="mt-8 rounded-lg bg-accent px-8 py-3 text-sm font-medium text-white transition-all hover:bg-accent-hover hover:shadow-lg"
        >
          Start for Free
        </button>
      </motion.div>
    </section>
  )
}

'use client'

import { motion } from 'framer-motion'
import { useAuthContext } from '@/components/AuthProvider'

export function CtaSection() {
  const { signIn } = useAuthContext()

  return (
    <section className="relative overflow-hidden items-center bg-primary px-6 py-24">
      <div className="absolute inset-0 opacity-[0.03]">
        <div className="absolute left-1/4 top-0 h-72 w-72 rounded-full bg-white blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-white blur-3xl" />
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.3) 1px, transparent 0)',
          backgroundSize: '40px 40px'
        }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="relative mx-auto max-w-2xl text-center"
      >
        <motion.span
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="mb-4 inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-wider text-white/70"
        >
          Get Started Today
        </motion.span>
        <h2 className="font-serif text-3xl font-bold text-white md:text-4xl">
          Ready to study <span className="italic text-accent-hover">smarter?</span>
        </h2>
        <p className="mt-4 text-gray-300">
          Join ARC and transform the way you work with documents.
        </p>
        <motion.button
          onClick={signIn}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="mt-8 rounded-lg bg-accent px-8 py-3 text-sm font-medium text-white shadow-lg transition-all hover:bg-accent-hover hover:shadow-xl"
        >
          Start for Free
        </motion.button>
      </motion.div>
    </section>
  )
}

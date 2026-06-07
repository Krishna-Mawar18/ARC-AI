'use client'

import { useAuthContext } from '@/components/AuthProvider'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'

export function Navbar() {
  const { user, loading, signIn } = useAuthContext()
  const router = useRouter()
  const [scrolled, setScrolled] = useState(false)
  const [signingIn, setSigningIn] = useState(false)

  useEffect(() => {
    if (signingIn && !loading && user) {
      setSigningIn(false)
      router.replace('/projects')
    }
  }, [signingIn, loading, user, router])

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleSignIn = useCallback(async () => {
    setSigningIn(true)
    try {
      await signIn()
    } catch {
      setSigningIn(false)
    }
  }, [signIn])

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-border bg-surface shadow-sm'
          : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-xl font-bold text-primary">
          ARC
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <Link
            href="#features"
            className="text-sm text-muted transition-colors hover:text-primary"
          >
            Features
          </Link>
          <Link
            href="#how-it-works"
            className="text-sm text-muted transition-colors hover:text-primary"
          >
            How it Works
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSignIn}
            className="rounded-lg px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-gray-100"
          >
            Sign In
          </button>
          <button
            onClick={handleSignIn}
            className="rounded-lg bg-accent px-5 py-2 text-sm font-medium text-white transition-all hover:bg-accent-hover hover:shadow-md"
          >
            Get Started
          </button>
        </div>
      </div>
    </header>
  )
}

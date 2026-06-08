'use client'

import { useState, useEffect, useCallback } from 'react'
import { onAuthStateChanged, signInWithGoogle, signOut as firebaseSignOut } from '@/lib/firebase/auth'
import type { FirebaseUser } from '@/lib/firebase/auth'
import type { User } from '@/types'

interface AuthState {
  user: FirebaseUser | null
  dbUser: User | null
  loading: boolean
  signIn: () => Promise<void>
  signOut: () => Promise<void>
}

export function useAuth(): AuthState {
  const [user, setUser] = useState<FirebaseUser | null>(null)
  const [dbUser, setDbUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(async (firebaseUser) => {
      setLoading(true)
      setUser(firebaseUser)

      if (firebaseUser) {
        try {
          const response = await fetch('/api/auth/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              firebase_uid: firebaseUser.uid,
              email: firebaseUser.email,
              name: firebaseUser.displayName || 'User',
              avatar_url: firebaseUser.photoURL,
            }),
          })
          if (response.ok) {
            const data = await response.json()
            setDbUser(data.user)
          }
        } catch {
          console.error('Failed to sync user with database')
        }
      } else {
        setDbUser(null)
      }

      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const signIn = useCallback(async () => {
    try {
      await signInWithGoogle()
    } catch (err: unknown) {
      if (
        err instanceof Error &&
        (('code' in err && (err as { code: string }).code === 'auth/cancelled-popup-request') ||
          err.message?.includes('auth/cancelled-popup-request'))
      ) {
        return
      }
      console.error('Sign-in failed:', err)
    }
  }, [])

  const signOut = useCallback(async () => {
    await firebaseSignOut()
    setDbUser(null)
  }, [])

  return { user, dbUser, loading, signIn, signOut }
}

'use client'

import { auth } from '@/lib/firebase/auth'

export async function fetchWithAuth(input: RequestInfo, init?: RequestInit) {
  const user = auth.currentUser
  const headers = new Headers(init?.headers)
  if (user) {
    headers.set('X-Firebase-UID', user.uid)
  }
  return fetch(input, { ...init, headers })
}

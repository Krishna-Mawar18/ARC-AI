import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged as firebaseOnAuthStateChanged,
  type User as FirebaseUser,
} from 'firebase/auth'
import { app } from './config'

const auth = getAuth(app)
const googleProvider = new GoogleAuthProvider()

export function signInWithGoogle(): Promise<FirebaseUser> {
  return signInWithPopup(auth, googleProvider).then((result) => result.user)
}

export function signOut(): Promise<void> {
  return firebaseSignOut(auth)
}

export function onAuthStateChanged(callback: (user: FirebaseUser | null) => void): () => void {
  return firebaseOnAuthStateChanged(auth, callback)
}

export { auth }
export type { FirebaseUser }

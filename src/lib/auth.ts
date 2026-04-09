import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth'
import { db } from './firebase'

export const auth = getAuth()
export const googleProvider = new GoogleAuthProvider()

export async function signInWithGoogle() {
  await signInWithPopup(auth, googleProvider)
}

export async function signOutUser() {
  await signOut(auth)
}

export { db }

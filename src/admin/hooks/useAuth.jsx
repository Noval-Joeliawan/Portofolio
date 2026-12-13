import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  signIn as svcSignIn,
  signOut as svcSignOut,
  onAuthChange,
  isAuthReady,
} from '../../services/authService'

// Satu subscription onAuthStateChange dipakai bersama oleh seluruh komponen admin.
const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onAuthChange((sess) => {
      setSession(sess)
      setLoading(false)
    })
    return unsub
  }, [])

  const signIn = useCallback((email, password) => svcSignIn(email, password), [])
  const signOut = useCallback(() => svcSignOut(), [])

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      email: session?.user?.email ?? null,
      loading,
      ready: isAuthReady(),
      signIn,
      signOut,
    }),
    [session, loading, signIn, signOut]
  )

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthCtx)
  if (!ctx) {
    // Fallback aman bila dipakai di luar provider (tidak seharusnya terjadi).
    return {
      session: null,
      user: null,
      email: null,
      loading: true,
      ready: false,
      signIn: () => Promise.reject(new Error('Auth belum siap')),
      signOut: () => Promise.resolve(),
    }
  }
  return ctx
}

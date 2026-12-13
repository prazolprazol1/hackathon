import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [profileError, setProfileError] = useState('')

  const loadProfile = useCallback(async (user) => {
    setProfileError('')
    if (!user) return setProfile(null)
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, role, locality_id, localities(name)')
      .eq('id', user.id)
      .single()
    if (error) setProfileError('Could not load your profile. Check your connection and try again.')
    setProfile(error ? null : { ...data, email: user.email, locality_name: data.localities?.name ?? null })
  }, [])

  useEffect(() => {
    if (!supabase) return setLoading(false)
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session)
      await loadProfile(data.session?.user)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession)
      // Defer the query: awaiting Supabase calls inside this callback can deadlock the auth client.
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') {
        setTimeout(() => loadProfile(newSession?.user), 0)
      }
    })
    return () => sub.subscription.unsubscribe()
  }, [loadProfile])

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    setSession(data.session)
    await loadProfile(data.user)
  }

  const signUp = async ({ email, password, fullName, localityId }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, locality_id: localityId } },
    })
    if (error) throw error
    if (data.session) {
      setSession(data.session)
      await loadProfile(data.user)
    }
    return data
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setSession(null)
    setProfile(null)
  }

  const refreshProfile = () => loadProfile(session?.user)

  return (
    <AuthContext.Provider value={{ session, profile, profileError, loading, signIn, signUp, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)

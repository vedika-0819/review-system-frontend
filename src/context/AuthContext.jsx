import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { normalizeUser } from '../utils/helpers'

const AuthContext = createContext(null)

const STORAGE_KEY = 'currentUser'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? normalizeUser(JSON.parse(stored)) : null
    } catch {
      return null
    }
  })

  const login = useCallback((userData) => {
    const normalized = normalizeUser(userData)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized))
    setUser(normalized)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }, [])

  const hasRole = useCallback(
    (...roles) => {
      if (!user?.role) return false
      return roles.includes(user.role)
    },
    [user],
  )

  const value = useMemo(
    () => ({
      user,
      login,
      logout,
      isAuthenticated: Boolean(user),
      hasRole,
    }),
    [user, login, logout, hasRole],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

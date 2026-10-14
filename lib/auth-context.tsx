'use client'

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { CurrentUser, getCurrentUser, logout as apiLogout, API_BASE_URL } from '@/lib/signal-api'

interface AuthContextType {
  user: CurrentUser | null
  loading: boolean
  refreshUser: () => Promise<void>
  login: () => void
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    try {
      const u = await getCurrentUser()
      setUser(u)
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  const login = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.location.href = `${API_BASE_URL}/auth/google/login`
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await apiLogout()
    } catch (err) {
      console.warn('Logout error:', err)
    }
    setUser(null)
    if (typeof window !== 'undefined') {
      window.location.href = '/app'
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

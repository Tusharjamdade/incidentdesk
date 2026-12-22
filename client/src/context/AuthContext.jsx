import { createContext, useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getMeApi, loginApi, registerApi } from '../api/authApi'
import { setUnauthorizedHandler } from '../api/client'
import { TOKEN_STORAGE_KEY } from '../utils/constants'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setUser(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession()
      navigate('/login', { replace: true })
    })
  }, [clearSession, navigate])

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY)
    if (!token) {
      setLoading(false)
      return
    }

    let isMounted = true
    getMeApi()
      .then((data) => {
        if (isMounted) setUser(data.user)
      })
      .catch(() => {
        if (isMounted) clearSession()
      })
      .finally(() => {
        if (isMounted) setLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [clearSession])

  const login = useCallback(async (credentials) => {
    const data = await loginApi(credentials)
    localStorage.setItem(TOKEN_STORAGE_KEY, data.token)
    setUser(data.user)
    return data.user
  }, [])

  const register = useCallback(async (payload) => {
    const data = await registerApi(payload)
    localStorage.setItem(TOKEN_STORAGE_KEY, data.token)
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(() => {
    clearSession()
    navigate('/login', { replace: true })
  }, [clearSession, navigate])

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    canEditIncidents: user?.role === 'admin' || user?.role === 'engineer',
    login,
    register,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

import { createContext, useContext, useState, useEffect } from 'react'
import { api } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('lumina_access')
    if (token) {
      api.get('/me/')
        .then(data => setUser(data))
        .catch(() => {
          localStorage.removeItem('lumina_access')
          localStorage.removeItem('lumina_refresh')
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (username, password) => {
    const data = await api.post('/login/', { username, password })
    localStorage.setItem('lumina_access', data.access)
    localStorage.setItem('lumina_refresh', data.refresh)
    setUser(data.user)
    return data
  }

  const signup = async (payload) => {
    const data = await api.post('/signup/', payload)
    localStorage.setItem('lumina_access', data.access)
    localStorage.setItem('lumina_refresh', data.refresh)
    setUser(data.user)
    return data
  }

  const logout = async () => {
    const refresh = localStorage.getItem('lumina_refresh')
    try { await api.post('/logout/', { refresh }) } catch (_) {}
    localStorage.removeItem('lumina_access')
    localStorage.removeItem('lumina_refresh')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)

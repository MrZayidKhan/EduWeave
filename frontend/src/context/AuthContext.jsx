import { createContext, useEffect, useState } from 'react'

import api from '../api/client'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('eduweave_token'))
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function bootstrap() {
      if (!token) {
        setLoading(false)
        return
      }
      try {
        const { data } = await api.get('/auth/me')
        setUser(data)
      } catch {
        localStorage.removeItem('eduweave_token')
        setToken(null)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }
    bootstrap()
  }, [token])

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password })
    localStorage.setItem('eduweave_token', data.access_token)
    setToken(data.access_token)
    const me = await api.get('/auth/me', {
      headers: { Authorization: `Bearer ${data.access_token}` },
    })
    setUser(me.data)
  }

  function logout() {
    localStorage.removeItem('eduweave_token')
    setToken(null)
    setUser(null)
  }

  return <AuthContext.Provider value={{ token, user, loading, login, logout }}>{children}</AuthContext.Provider>
}

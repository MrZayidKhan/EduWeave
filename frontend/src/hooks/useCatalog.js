import { useCallback, useEffect, useState } from 'react'

import api from '../api/client'

export function useCatalog() {
  const [catalog, setCatalog] = useState({
    departments: [],
    sections: [],
    subjects: [],
    faculty: [],
    students: [],
    assignments: [],
    attendance_sessions: [],
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    try {
      setLoading(true)
      const { data } = await api.get('/meta/catalog')
      setCatalog(data)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { catalog, loading, error, refresh }
}

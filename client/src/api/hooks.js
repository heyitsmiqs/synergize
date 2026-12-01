import { useCallback, useEffect, useState } from 'react'
import { api, apiErrorMessage } from './axios'

const EMPTY = []

export function useApiResource(path, key, fallback = EMPTY) {
  const [data, setData] = useState(fallback)
  const [loading, setLoading] = useState(Boolean(path))
  const [error, setError] = useState('')
  const reload = useCallback(async () => {
    if (!path) return
    setLoading(true)
    setError('')
    try {
      const response = await api.get(path)
      setData(response.data[key] ?? fallback)
    } catch (requestError) {
      setError(apiErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [fallback, key, path])

  useEffect(() => { reload() }, [reload])
  return { data, setData, loading, error, reload }
}

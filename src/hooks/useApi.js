import { useState, useCallback, useRef, useEffect } from 'react'
import { toast } from 'react-hot-toast'

export const useApi = (apiFunction, initialData = null) => {
  const [state, setState] = useState({
    data: initialData,
    loading: false,
    error: null,
  })

  const abortControllerRef = useRef(null)

  const execute = useCallback(async (...args) => {
    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    abortControllerRef.current = new AbortController()

    try {
      setState(prev => ({ ...prev, loading: true, error: null }))
      const result = await apiFunction(...args, {
        signal: abortControllerRef.current.signal,
      })
      setState({ data: result, loading: false, error: null })
      return result
    } catch (error) {
      if (error.name !== 'AbortError') {
        setState(prev => ({ ...prev, loading: false, error: error.message }))
      }
      throw error
    } finally {
      abortControllerRef.current = null
    }
  }, [apiFunction])

  const clear = useCallback(() => {
    setState({ data: initialData, loading: false, error: null })
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
  }, [initialData])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [])

  return { ...state, execute, clear }
}

export const useDebouncedApi = (apiFunction, delay = 300) => {
  const { data, loading, error, execute, clear } = useApi(apiFunction)
  const timeoutRef = useRef()

  const debouncedExecute = useCallback((...args) => {
    clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => {
      execute(...args)
    }, delay)
  }, [execute, delay])

  useEffect(() => {
    return () => clearTimeout(timeoutRef.current)
  }, [])

  return { data, loading, error, execute: debouncedExecute, clear }
}
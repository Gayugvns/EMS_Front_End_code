import { useState, useEffect, useCallback, useRef } from 'react'

// Simple debounce hook
export const useDebounce = (value, delay = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(timer)
    }
  }, [value, delay])

  return debouncedValue
}

// Debounced callback hook
export const useDebouncedCallback = (callback, delay = 500) => {
  const timeoutRef = useRef()
  const callbackRef = useRef(callback)

  // Update callback ref if callback changes
  useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  const debouncedCallback = useCallback((...args) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    timeoutRef.current = setTimeout(() => {
      callbackRef.current(...args)
    }, delay)
  }, [delay])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  return debouncedCallback
}

// Debounced state hook
export const useDebouncedState = (initialValue, delay = 500) => {
  const [value, setValue] = useState(initialValue)
  const [debouncedValue, setDebouncedValue] = useState(initialValue)
  const timeoutRef = useRef()

  const setDebouncedState = useCallback((newValue) => {
    setValue(newValue)

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    timeoutRef.current = setTimeout(() => {
      setDebouncedValue(newValue)
    }, delay)
  }, [delay])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  return [value, debouncedValue, setDebouncedState]
}

// Debounced effect hook
export const useDebouncedEffect = (effect, deps, delay = 500) => {
  useEffect(() => {
    const handler = setTimeout(() => effect(), delay)

    return () => {
      clearTimeout(handler)
    }
  }, [...(deps || []), delay])
}

// Search debounce hook
export const useDebouncedSearch = (initialValue = '', delay = 500) => {
  const [searchTerm, setSearchTerm] = useState(initialValue)
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(initialValue)
  const timeoutRef = useRef()

  const handleSearch = useCallback((term) => {
    setSearchTerm(term)

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    timeoutRef.current = setTimeout(() => {
      setDebouncedSearchTerm(term)
    }, delay)
  }, [delay])

  // Cleanup
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  return {
    searchTerm,
    debouncedSearchTerm,
    handleSearch,
    reset: () => {
      setSearchTerm('')
      setDebouncedSearchTerm('')
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    },
  }
}
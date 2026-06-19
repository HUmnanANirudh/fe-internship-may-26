import { useState, useEffect, useRef } from 'react'
import type { Item, UseSearchReturn } from '../types'
import { searchItems } from '../services/mockApi'
import { useDebounce } from './useDebounce'

export function useSearch(): UseSearchReturn {
  const [query, setQuery] = useState(() => {
    const searchParams = new URLSearchParams(window.location.search)
    return searchParams.get('q') || ''
  })
  const [results, setResults] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const debouncedQuery = useDebounce(query, 300)
  const latestRequestId = useRef(0)

  useEffect(() => {
    let mounted = true
    const requestId = ++latestRequestId.current

    setIsLoading(true)
    setError(null)

    const searchPromise = debouncedQuery.length === 0 ? searchItems('') : searchItems(debouncedQuery)

    searchPromise
      .then(data => {
        if (mounted && requestId === latestRequestId.current) {
          setResults(data)
          setIsLoading(false)
        }
      })
      .catch(err => {
        if (mounted && requestId === latestRequestId.current) {
          setError(err instanceof Error ? err.message : 'An error occurred')
          setIsLoading(false)
        }
      })

    return () => {
      mounted = false
    }
  }, [debouncedQuery])

  useEffect(() => {
    const url = new URL(window.location.href)
    if (query) {
      url.searchParams.set('q', query)
    } else {
      url.searchParams.delete('q')
    }
    window.history.replaceState({}, '', url)
  }, [query])

  return { query, setQuery, results, isLoading, error }
}

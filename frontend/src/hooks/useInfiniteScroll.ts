import { useEffect, useRef, useCallback } from 'react'

export function useInfiniteScroll(
  callback: () => void,
  hasMore: boolean,
  loading: boolean,
): React.RefObject<HTMLDivElement> {
  const sentinelRef = useRef<HTMLDivElement>(null)

  const handleIntersect = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      if (entries[0].isIntersecting && hasMore && !loading) {
        callback()
      }
    },
    [callback, hasMore, loading],
  )

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver(handleIntersect, {
      rootMargin: '200px',
    })

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [handleIntersect])

  return sentinelRef
}

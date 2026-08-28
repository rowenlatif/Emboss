import { useCallback, useMemo, useState } from 'react'
import type { Mark } from '../types'

/**
 * Marks are appended one completed action at a time (one finished stroke, or one stamp
 * placement), so the array itself is the undo stack — popping the tail always undoes
 * exactly the most recent action, and repeated undo walks back through history correctly.
 */
export function useDrawingHistory() {
  const [marks, setMarks] = useState<Mark[]>([])

  const addMark = useCallback((mark: Mark) => {
    setMarks((prev) => [...prev, mark])
  }, [])

  const undo = useCallback(() => {
    setMarks((prev) => prev.slice(0, -1))
  }, [])

  const clear = useCallback(() => {
    setMarks([])
  }, [])

  const canUndo = useMemo(() => marks.length > 0, [marks])

  return { marks, addMark, undo, clear, canUndo }
}

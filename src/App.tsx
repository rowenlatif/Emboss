import { useCallback, useEffect, useRef, useState } from 'react'
import { FinishedActions } from './components/FinishedActions'
import { MetalCard } from './components/MetalCard'
import { PressButton } from './components/PressButton'
import { ToolPicker } from './components/ToolPicker'
import { useDrawingHistory } from './hooks/useDrawingHistory'
import type { Phase, ToolId } from './types'
import styles from './App.module.css'

const SHARE_CONFIRMATION_MS = 2400

export default function App() {
  const [phase, setPhase] = useState<Phase>('design')
  const [activeTool, setActiveTool] = useState<ToolId>('line')
  const [shareConfirmed, setShareConfirmed] = useState(false)
  const { marks, addMark, undo, clear, canUndo } = useDrawingHistory()
  const shareTimeoutRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    return () => window.clearTimeout(shareTimeoutRef.current)
  }, [])

  const handleStartOver = useCallback(() => {
    clear()
    setActiveTool('line')
    setShareConfirmed(false)
    setPhase('design')
  }, [clear])

  const handlePress = useCallback(() => {
    if (marks.length === 0) return
    setPhase('pressing')
  }, [marks.length])

  const handlePressAnimationEnd = useCallback(() => {
    setPhase('finished')
  }, [])

  const handleShare = useCallback(async () => {
    const shareData = {
      title: 'Emboss',
      text: 'I embossed something.',
      url: window.location.href,
    }

    if (navigator.share) {
      try {
        await navigator.share(shareData)
      } catch {
        // user cancelled or the share sheet failed — no further action needed
      }
      return
    }

    try {
      await navigator.clipboard.writeText(window.location.href)
      setShareConfirmed(true)
      window.clearTimeout(shareTimeoutRef.current)
      shareTimeoutRef.current = window.setTimeout(
        () => setShareConfirmed(false),
        SHARE_CONFIRMATION_MS
      )
    } catch {
      // clipboard unavailable; nothing further we can do without a backend
    }
  }, [])

  return (
    <main className={styles.page}>
      <div className={styles.center}>
        <p className={styles.headline}>make an impression.</p>

        <MetalCard
          phase={phase}
          marks={marks}
          activeTool={activeTool}
          onCommitStroke={addMark}
          onPlaceStamp={addMark}
          onPressAnimationEnd={handlePressAnimationEnd}
        />

        <div className={styles.collapse} data-hidden={phase !== 'design' || undefined}>
          <div className={styles.collapseInner}>
            <div className={styles.controls}>
              <ToolPicker
                activeTool={activeTool}
                onSelectTool={setActiveTool}
                onUndo={undo}
                onReset={handleStartOver}
                canUndo={canUndo}
                disabled={phase !== 'design'}
              />
              <PressButton disabled={marks.length === 0} onPress={handlePress} />
            </div>
          </div>
        </div>

        <div className={styles.collapse} data-hidden={phase !== 'finished' || undefined}>
          <div className={styles.collapseInner}>
            <FinishedActions
              onShare={handleShare}
              onStartOver={handleStartOver}
              shareConfirmed={shareConfirmed}
            />
          </div>
        </div>
      </div>
    </main>
  )
}

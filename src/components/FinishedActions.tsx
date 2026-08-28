import styles from './FinishedActions.module.css'

interface FinishedActionsProps {
  onShare: () => void
  onStartOver: () => void
  shareConfirmed: boolean
}

export function FinishedActions({ onShare, onStartOver, shareConfirmed }: FinishedActionsProps) {
  return (
    <div className={styles.wrap}>
      <div className={styles.row}>
        <button type="button" className={styles.action} onClick={onShare}>
          Share design
        </button>
        <span className={styles.divider} aria-hidden="true">
          ·
        </span>
        <button type="button" className={styles.action} onClick={onStartOver}>
          Start over
        </button>
      </div>
      <p className={styles.status} role="status" aria-live="polite">
        {shareConfirmed ? 'Link copied' : ''}
      </p>
    </div>
  )
}

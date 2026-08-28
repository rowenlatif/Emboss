import styles from './ToolPill.module.css'

interface ToolPillProps {
  label: string
  selected: boolean
  onClick: () => void
  disabled?: boolean
}

export function ToolPill({ label, selected, onClick, disabled }: ToolPillProps) {
  return (
    <button
      type="button"
      className={styles.pill}
      data-selected={selected || undefined}
      aria-pressed={selected}
      onClick={onClick}
      disabled={disabled}
    >
      {label}
    </button>
  )
}

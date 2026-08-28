import { useState } from 'react'
import styles from './PressButton.module.css'

interface PressButtonProps {
  disabled: boolean
  onPress: () => void
}

export function PressButton({ disabled, onPress }: PressButtonProps) {
  const [pressed, setPressed] = useState(false)

  const handleClick = () => {
    if (disabled) return
    setPressed(true)
    onPress()
  }

  return (
    <button
      type="button"
      className={styles.button}
      data-pressed={pressed || undefined}
      onClick={handleClick}
      onAnimationEnd={() => setPressed(false)}
      disabled={disabled}
    >
      <span className={styles.ripple} aria-hidden="true" />
      <span className={styles.label}>Press it in!</span>
    </button>
  )
}

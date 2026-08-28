import styles from './PressButton.module.css'

interface PressButtonProps {
  disabled: boolean
  onPress: () => void
}

export function PressButton({ disabled, onPress }: PressButtonProps) {
  return (
    <button type="button" className={styles.button} onClick={onPress} disabled={disabled}>
      Press it in!
    </button>
  )
}

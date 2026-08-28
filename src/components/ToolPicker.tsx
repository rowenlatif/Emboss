import type { ToolId } from '../types'
import { ToolPill } from './ToolPill'
import styles from './ToolPicker.module.css'

const TOOLS: { id: ToolId; label: string }[] = [
  { id: 'line', label: 'Line' },
  { id: 'dotted', label: 'Dotted' },
  { id: 'star', label: 'Star' },
  { id: 'heart', label: 'Heart' },
  { id: 'flower', label: 'Flower' },
]

interface ToolPickerProps {
  activeTool: ToolId
  onSelectTool: (tool: ToolId) => void
  onUndo: () => void
  onReset: () => void
  canUndo: boolean
  disabled: boolean
}

export function ToolPicker({
  activeTool,
  onSelectTool,
  onUndo,
  onReset,
  canUndo,
  disabled,
}: ToolPickerProps) {
  return (
    <div className={styles.row}>
      <div className={styles.pills} role="group" aria-label="Drawing and stamp tools">
        {TOOLS.map((tool) => (
          <ToolPill
            key={tool.id}
            label={tool.label}
            selected={activeTool === tool.id}
            onClick={() => onSelectTool(tool.id)}
            disabled={disabled}
          />
        ))}
      </div>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.textButton}
          onClick={onUndo}
          disabled={disabled || !canUndo}
        >
          Undo
        </button>
        <button
          type="button"
          className={styles.textButton}
          onClick={onReset}
          disabled={disabled || !canUndo}
        >
          Start over
        </button>
      </div>
    </div>
  )
}

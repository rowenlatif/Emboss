import type { StampTool } from '../types'

/** All stamps are authored in a 24x24 box centered on (12, 12) so placement math stays uniform. */
export const STAMP_BOX = 24

export function StampShape({ tool }: { tool: StampTool }) {
  switch (tool) {
    case 'star':
      return (
        <path d="M12,2 L14.35,8.76 L21.51,8.91 L15.8,13.24 L17.88,20.09 L12,16 L6.12,20.09 L8.2,13.24 L2.49,8.91 L9.65,8.76 Z" />
      )
    case 'heart':
      return (
        <path d="M12,20.5 C7,16.5 3,12.6 3,8.6 C3,5.6 5.4,3.4 8.2,3.4 C9.9,3.4 11.3,4.2 12,5.5 C12.7,4.2 14.1,3.4 15.8,3.4 C18.6,3.4 21,5.6 21,8.6 C21,12.6 17,16.5 12,20.5 Z" />
      )
    case 'flower':
      return (
        <g>
          <circle cx="12" cy="6" r="4.4" />
          <circle cx="17.71" cy="10.15" r="4.4" />
          <circle cx="15.53" cy="16.85" r="4.4" />
          <circle cx="8.47" cy="16.85" r="4.4" />
          <circle cx="6.29" cy="10.15" r="4.4" />
          <circle cx="12" cy="12" r="3.2" />
        </g>
      )
    default:
      return null
  }
}

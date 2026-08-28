export type DrawTool = 'line' | 'dotted'
export type StampTool = 'star' | 'heart' | 'flower'
export type ToolId = DrawTool | StampTool

export interface Point {
  x: number
  y: number
}

export interface StrokeMark {
  kind: 'stroke'
  id: string
  tool: DrawTool
  points: Point[]
}

export interface StampMark {
  kind: 'stamp'
  id: string
  tool: StampTool
  x: number
  y: number
  rotation: number
}

export type Mark = StrokeMark | StampMark

export type Phase = 'design' | 'pressing' | 'finished'

export interface Lighting {
  azimuth: number
  elevation: number
}

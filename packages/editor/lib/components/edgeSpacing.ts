export type EdgeSpacingSide = 'top' | 'right' | 'bottom' | 'left'

export type EdgeSpacingSides = Record<EdgeSpacingSide, number>

export interface SpacingPreset {
  label: string
  value: number
}

export const EDGE_SPACING_SIDES: EdgeSpacingSide[] = ['top', 'right', 'bottom', 'left']

/** 默认快捷预设：无 / 小 / 中 / 大 */
export const DEFAULT_EDGE_SPACING_PRESETS: SpacingPreset[] = [
  { label: '无', value: 0 },
  { label: '小', value: 8 },
  { label: '中', value: 16 },
  { label: '大', value: 24 },
]

export function createEdgeSpacing(value = 0): EdgeSpacingSides {
  return {
    top: value,
    right: value,
    bottom: value,
    left: value,
  }
}

function toNumber(value: unknown): number {
  if (typeof value === 'number')
    return Number.isFinite(value) ? value : 0
  if (typeof value === 'string') {
    const parsed = Number.parseFloat(value)
    return Number.isFinite(parsed) ? parsed : 0
  }
  return 0
}

/**
 * 将 CSS 简写（如 `8px 16px`）、数字或四边对象解析为四边数值。
 * 无法识别的值按 0 处理，保证旧数据或异常数据下组件仍可正常编辑。
 */
export function parseEdgeSpacing(value: unknown): EdgeSpacingSides {
  if (value == null || value === '')
    return createEdgeSpacing()

  if (typeof value === 'number')
    return createEdgeSpacing(toNumber(value))

  if (typeof value === 'string') {
    const parts = value.trim().split(/\s+/).filter(Boolean).map(toNumber)
    if (parts.length === 1)
      return createEdgeSpacing(parts[0])
    if (parts.length === 2)
      return { top: parts[0], right: parts[1], bottom: parts[0], left: parts[1] }
    if (parts.length === 3)
      return { top: parts[0], right: parts[1], bottom: parts[2], left: parts[1] }
    if (parts.length >= 4)
      return { top: parts[0], right: parts[1], bottom: parts[2], left: parts[3] }
    return createEdgeSpacing()
  }

  if (typeof value === 'object') {
    const record = value as Record<string, unknown>
    return {
      top: toNumber(record.top),
      right: toNumber(record.right),
      bottom: toNumber(record.bottom),
      left: toNumber(record.left),
    }
  }

  return createEdgeSpacing()
}

/** 按 CSS 简写规则序列化，数值相同时自动合并为 1～3 段，便于阅读和存储。 */
export function serializeEdgeSpacing(sides: EdgeSpacingSides, unit = 'px'): string {
  const format = (value: number) => `${value}${unit}`
  const { top, right, bottom, left } = sides
  if (top === right && right === bottom && bottom === left)
    return format(top)
  if (top === bottom && right === left)
    return `${format(top)} ${format(right)}`
  if (left === right)
    return `${format(top)} ${format(right)} ${format(bottom)}`
  return `${format(top)} ${format(right)} ${format(bottom)} ${format(left)}`
}

export function isUniformEdgeSpacing(sides: EdgeSpacingSides): boolean {
  return sides.top === sides.right && sides.right === sides.bottom && sides.bottom === sides.left
}

/** 单独写入某一边的数值。 */
export function setEdgeSpacingSide(
  sides: EdgeSpacingSides,
  side: EdgeSpacingSide,
  value: number,
): EdgeSpacingSides {
  return { ...sides, [side]: value }
}

export type EdgeSpacingAxis = 'vertical' | 'horizontal'

/** 按上下或左右成对写入数值，用于左右留白等成对设置。 */
export function setEdgeSpacingAxis(
  sides: EdgeSpacingSides,
  axis: EdgeSpacingAxis,
  value: number,
): EdgeSpacingSides {
  return axis === 'vertical'
    ? { ...sides, top: value, bottom: value }
    : { ...sides, right: value, left: value }
}

/** 左右两侧数值一致时，查找匹配的快捷预设。 */
export function findHorizontalPreset(
  sides: EdgeSpacingSides,
  presets: SpacingPreset[],
): SpacingPreset | undefined {
  if (sides.left !== sides.right)
    return
  return presets.find(preset => preset.value === sides.left)
}

export function clampEdgeSpacing(value: number | null | undefined, min: number, max: number): number {
  const safe = typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : min
  return Math.min(max, Math.max(min, safe))
}

import type { CSSProperties } from 'vue'

/**
 * 为编辑器内新创建的组件补齐默认样式。
 *
 * 页面根节点是 `flex-direction: column` 且 `align-items: center` 的布局，
 * 未显式指定宽度的组件需要 `align-self: stretch` 才能撑满一行；
 * 已声明 `width` 或 `alignSelf` 的组件保留原配置。
 */
export function applyDefaultWidgetStyle(style: CSSProperties = {}): CSSProperties {
  if (style.width === undefined && style.alignSelf === undefined)
    style.alignSelf = 'stretch'
  return style
}

import type { CSSProperties } from 'vue'

/**
 * 为编辑器内新创建的组件补齐默认样式。
 *
 * 页面根节点是 `flex-direction: column` 且 `align-items: center` 的布局，
 * 组件需要 `align-self: stretch` 才能撑满一行；组件自身或调用方已声明的样式优先。
 */
export function applyDefaultWidgetStyle(style: CSSProperties = {}): CSSProperties {
  if (style.alignSelf === undefined)
    style.alignSelf = 'stretch'
  return style
}

/* eslint-disable test/no-import-node-test */
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { applyDefaultWidgetStyle } from '../lib/widgetStyle.ts'

describe('applyDefaultWidgetStyle', () => {
  it('新创建的组件默认追加 align-self: stretch', () => {
    const style = applyDefaultWidgetStyle({ marginTop: 8 })
    assert.deepEqual(style, { marginTop: 8, alignSelf: 'stretch' })
  })

  it('组件已声明 width 时不追加 align-self', () => {
    const style = applyDefaultWidgetStyle({ width: 375 })
    assert.deepEqual(style, { width: 375 })
  })

  it('组件已声明 width: 0 时同样不追加 align-self', () => {
    const style = applyDefaultWidgetStyle({ width: 0 })
    assert.deepEqual(style, { width: 0 })
  })

  it('组件已声明 alignSelf 时保留原值', () => {
    const style = applyDefaultWidgetStyle({ alignSelf: 'center' })
    assert.equal(style.alignSelf, 'center')
  })

  it('未传入 style 时返回包含 align-self: stretch 的对象', () => {
    assert.deepEqual(applyDefaultWidgetStyle(), { alignSelf: 'stretch' })
  })
})

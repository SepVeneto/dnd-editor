/* eslint-disable test/no-import-node-test */
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  clampEdgeSpacing,
  createEdgeSpacing,
  DEFAULT_EDGE_SPACING_PRESETS,
  findHorizontalPreset,
  isUniformEdgeSpacing,
  parseEdgeSpacing,
  serializeEdgeSpacing,
  setEdgeSpacingAxis,
  setEdgeSpacingSide,
} from '../lib/components/edgeSpacing.ts'

describe('edge spacing', () => {
  it('parses css shorthand, numbers and side objects', () => {
    assert.deepEqual(parseEdgeSpacing(undefined), createEdgeSpacing())
    assert.deepEqual(parseEdgeSpacing(8), createEdgeSpacing(8))
    assert.deepEqual(parseEdgeSpacing('8px'), createEdgeSpacing(8))
    assert.deepEqual(parseEdgeSpacing('8px 16px'), { top: 8, right: 16, bottom: 8, left: 16 })
    assert.deepEqual(parseEdgeSpacing('8px 16px 24px'), { top: 8, right: 16, bottom: 24, left: 16 })
    assert.deepEqual(parseEdgeSpacing('8px 16px 24px 4px'), { top: 8, right: 16, bottom: 24, left: 4 })
    assert.deepEqual(
      parseEdgeSpacing({ top: 4, right: 8, bottom: 12, left: 16 }),
      { top: 4, right: 8, bottom: 12, left: 16 },
    )
    assert.deepEqual(parseEdgeSpacing('auto'), createEdgeSpacing())
  })

  it('serializes sides with compact css shorthand', () => {
    assert.equal(serializeEdgeSpacing(createEdgeSpacing(8)), '8px')
    assert.equal(serializeEdgeSpacing({ top: 8, right: 16, bottom: 8, left: 16 }), '8px 16px')
    assert.equal(serializeEdgeSpacing({ top: 8, right: 16, bottom: 24, left: 16 }), '8px 16px 24px')
    assert.equal(serializeEdgeSpacing({ top: 8, right: 16, bottom: 24, left: 4 }), '8px 16px 24px 4px')
    assert.equal(serializeEdgeSpacing(createEdgeSpacing(8), 'rem'), '8rem')
  })

  it('detects uniform sides', () => {
    assert.equal(isUniformEdgeSpacing(createEdgeSpacing(8)), true)
    assert.equal(isUniformEdgeSpacing({ top: 8, right: 16, bottom: 8, left: 16 }), false)
  })

  it('matches horizontal presets by left and right sides', () => {
    assert.deepEqual(
      findHorizontalPreset({ top: 4, right: 16, bottom: 24, left: 16 }, DEFAULT_EDGE_SPACING_PRESETS),
      { label: '中', value: 16 },
    )
    assert.deepEqual(
      findHorizontalPreset(createEdgeSpacing(0), DEFAULT_EDGE_SPACING_PRESETS),
      { label: '无', value: 0 },
    )
    assert.equal(
      findHorizontalPreset({ top: 16, right: 16, bottom: 16, left: 8 }, DEFAULT_EDGE_SPACING_PRESETS),
      undefined,
    )
    assert.equal(
      findHorizontalPreset({ top: 16, right: 13, bottom: 16, left: 13 }, DEFAULT_EDGE_SPACING_PRESETS),
      undefined,
    )
  })

  it('clamps and rounds values into range', () => {
    assert.equal(clampEdgeSpacing(-4, 0, 100), 0)
    assert.equal(clampEdgeSpacing(120, 0, 100), 100)
    assert.equal(clampEdgeSpacing(7.6, 0, 100), 8)
    assert.equal(clampEdgeSpacing(Number.NaN, 0, 100), 0)
    assert.equal(clampEdgeSpacing(undefined, 4, 100), 4)
    assert.equal(clampEdgeSpacing(null, 4, 100), 4)
  })

  it('sets a single side without touching the others', () => {
    const base = { top: 4, right: 8, bottom: 12, left: 16 }
    assert.deepEqual(setEdgeSpacingSide(base, 'top', 20), {
      top: 20,
      right: 8,
      bottom: 12,
      left: 16,
    })
    assert.deepEqual(setEdgeSpacingSide(base, 'bottom', 0), {
      top: 4,
      right: 8,
      bottom: 0,
      left: 16,
    })
  })

  it('sets vertical or horizontal pairs together', () => {
    const base = { top: 4, right: 8, bottom: 12, left: 16 }
    assert.deepEqual(setEdgeSpacingAxis(base, 'vertical', 20), {
      top: 20,
      right: 8,
      bottom: 20,
      left: 16,
    })
    assert.deepEqual(setEdgeSpacingAxis(base, 'horizontal', 20), {
      top: 4,
      right: 20,
      bottom: 12,
      left: 20,
    })
  })
})

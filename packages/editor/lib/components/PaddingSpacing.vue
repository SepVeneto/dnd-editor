<template>
  <div
    class="padding-spacing"
    :class="{ 'is-disabled': disabled, 'is-divided': divider }"
  >
    <section class="es-section">
      <h4 class="es-section__title">
        内容内边距
      </h4>
      <div class="es-subhead">
        <span class="es-subhead__label">四边统一</span>
        <button
          type="button"
          class="es-status"
          :class="{ 'is-on': unified }"
          :aria-pressed="unified"
          :disabled="disabled"
          :title="unified ? '当前四边使用相同数值，点击改为分别设置' : '当前四边分别设置，点击后四边保持相同数值'"
          @click="toggleUnified"
        >
          {{ unified ? '已开启' : '已关闭' }}
        </button>
      </div>
      <div class="es-preview">
        <span class="es-preview__edge es-preview__edge--top">
          <ElInputNumber
            class="es-number es-number--edge"
            :model-value="sides.top"
            :min="min"
            :max="max"
            :step="step"
            :controls="false"
            :value-on-clear="min"
            :disabled="disabled"
            aria-label="上内边距"
            size="small"
            @update:model-value="setSide('top', $event)"
          />
          <span class="es-unit">{{ unit }}</span>
        </span>
        <span class="es-preview__edge es-preview__edge--left">
          <ElInputNumber
            class="es-number es-number--edge"
            :model-value="sides.left"
            :min="min"
            :max="max"
            :step="step"
            :controls="false"
            :value-on-clear="min"
            :disabled="disabled"
            aria-label="左内边距"
            size="small"
            @update:model-value="setSide('left', $event)"
          />
          <span class="es-unit">{{ unit }}</span>
        </span>
        <div class="es-preview__content">
          内容预览
        </div>
        <span class="es-preview__edge es-preview__edge--right">
          <ElInputNumber
            class="es-number es-number--edge"
            :model-value="sides.right"
            :min="min"
            :max="max"
            :step="step"
            :controls="false"
            :value-on-clear="min"
            :disabled="disabled"
            aria-label="右内边距"
            size="small"
            @update:model-value="setSide('right', $event)"
          />
          <span class="es-unit">{{ unit }}</span>
        </span>
        <span class="es-preview__edge es-preview__edge--bottom">
          <ElInputNumber
            class="es-number es-number--edge"
            :model-value="sides.bottom"
            :min="min"
            :max="max"
            :step="step"
            :controls="false"
            :value-on-clear="min"
            :disabled="disabled"
            aria-label="下内边距"
            size="small"
            @update:model-value="setSide('bottom', $event)"
          />
          <span class="es-unit">{{ unit }}</span>
        </span>
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import type { EdgeSpacingSide, EdgeSpacingSides } from './edgeSpacing'
import { ElInputNumber } from 'element-plus'
import { ref, watch } from 'vue'
import {
  clampEdgeSpacing,
  createEdgeSpacing,
  isUniformEdgeSpacing,
  parseEdgeSpacing,
  serializeEdgeSpacing,
  setEdgeSpacingSide,
} from './edgeSpacing'

const props = withDefaults(defineProps<{
  min?: number
  max?: number
  step?: number
  unit?: string
  disabled?: boolean
  /** 是否在顶部显示分割线，用于与上一个间距配置项拼接 */
  divider?: boolean
}>(), {
  min: 0,
  max: 999,
  step: 1,
  unit: 'px',
  disabled: false,
  divider: false,
})

const model = defineModel<string | number | EdgeSpacingSides | null>()

const sides = ref<EdgeSpacingSides>(parseEdgeSpacing(model.value))
const unified = ref(isUniformEdgeSpacing(sides.value))
const lastEditedSide = ref<EdgeSpacingSide>('top')
let lastEmitted: string | undefined

watch(model, (value) => {
  if (value === lastEmitted)
    return
  sides.value = parseEdgeSpacing(value)
  unified.value = isUniformEdgeSpacing(sides.value)
})

function commit(next: EdgeSpacingSides) {
  sides.value = next
  const serialized = serializeEdgeSpacing(next, props.unit)
  lastEmitted = serialized
  model.value = serialized
}

function setSide(side: EdgeSpacingSide, value: number | null | undefined) {
  lastEditedSide.value = side
  const next = clampEdgeSpacing(value, props.min, props.max)
  if (unified.value) {
    commit(createEdgeSpacing(next))
    return
  }
  commit(setEdgeSpacingSide(sides.value, side, next))
}

function toggleUnified() {
  if (unified.value) {
    unified.value = false
    return
  }
  unified.value = true
  if (!isUniformEdgeSpacing(sides.value))
    commit(createEdgeSpacing(sides.value[lastEditedSide.value]))
}
</script>

<style scoped>
.padding-spacing {
  width: 100%;
  color: var(--mpd-text-color-regular, #606266);
  font-size: 12px;
  line-height: 1.4;
}

.padding-spacing.is-divided {
  padding-top: 14px;
  border-top: 1px solid var(--mpd-border-color-lighter, #ebeef5);
}

.es-section__title {
  margin: 0 0 8px;
  color: var(--mpd-text-color-primary, #303133);
  font-size: 13px;
  font-weight: 600;
  line-height: 20px;
}

.es-unit {
  color: var(--mpd-text-color-secondary, #909399);
  font-size: 12px;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.es-subhead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 20px;
  margin-bottom: 8px;
}

.es-subhead__label {
  color: var(--mpd-text-color-secondary, #909399);
  font-size: 12px;
}

.es-status {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 22px;
  padding: 0 10px;
  border: none;
  border-radius: 11px;
  background: var(--mpd-fill-color-light, #f5f7fa);
  color: var(--mpd-text-color-secondary, #909399);
  font-size: 11px;
  line-height: 1;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
}

.es-status.is-on {
  background: var(--mpd-color-primary-light-9, #ecf5ff);
  color: var(--mpd-color-primary, #4089ef);
  font-weight: 500;
}

.es-status:hover:not(:disabled):not(.is-on) {
  color: var(--mpd-text-color-regular, #606266);
  background: var(--mpd-fill-color, #f0f2f5);
}

.es-status:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.es-preview {
  display: grid;
  grid-template-columns: 52px minmax(0, 1fr) 52px;
  grid-template-rows: 26px minmax(52px, 1fr) 26px;
  align-items: center;
  justify-items: center;
  padding: 8px;
  border: 1px solid var(--mpd-border-color-lighter, #ebeef5);
  border-radius: 8px;
  background: var(--mpd-bg-color, #fff);
}

.es-preview__content {
  display: flex;
  grid-column: 2;
  grid-row: 2;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  min-height: 48px;
  border-radius: 4px;
  background: #e3f4ea;
  color: var(--mpd-text-color-primary, #303133);
  font-size: 12px;
}

.es-preview__edge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  line-height: 1;
}

.es-preview__edge--top {
  grid-column: 2;
  grid-row: 1;
}

.es-preview__edge--bottom {
  grid-column: 2;
  grid-row: 3;
}

.es-preview__edge--left {
  grid-column: 1;
  grid-row: 2;
}

.es-preview__edge--right {
  grid-column: 3;
  grid-row: 2;
}

.es-number {
  width: 30px;
}

.padding-spacing .es-number :deep(.mpd-input__wrapper) {
  padding: 0;
  border-radius: 4px;
  background: transparent;
  box-shadow: none;
  transition: background-color 0.2s, box-shadow 0.2s;
}

.padding-spacing .es-number:hover :deep(.mpd-input__wrapper) {
  background: var(--mpd-fill-color-light, #f5f7fa);
}

.padding-spacing .es-number:focus-within :deep(.mpd-input__wrapper) {
  background: var(--mpd-bg-color, #fff);
  box-shadow: 0 0 0 1px var(--mpd-color-primary, #4089ef) inset;
}

.padding-spacing .es-number :deep(.mpd-input__inner) {
  padding: 0;
  color: var(--mpd-text-color-regular, #606266);
  font-size: 12px;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.padding-spacing .es-number :deep(input::-webkit-outer-spin-button),
.padding-spacing .es-number :deep(input::-webkit-inner-spin-button) {
  appearance: none;
  margin: 0;
}

.padding-spacing.is-disabled {
  opacity: 0.7;
}
</style>

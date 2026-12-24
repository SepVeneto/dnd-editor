<template>
  <div
    class="margin-spacing"
    :class="{ 'is-disabled': disabled, 'is-divided': divider }"
  >
    <section class="es-section">
      <h4 class="es-section__title">
        模块间距
      </h4>
      <div class="es-row">
        <span class="es-row__label">与上一个模块</span>
        <span class="es-row__value">
          <ElInputNumber
            class="es-number es-number--bold"
            :model-value="sides.top"
            :min="-max"
            :max="max"
            :step="step"
            :controls="false"
            :value-on-clear="min"
            :disabled="disabled"
            aria-label="与上一个模块的距离"
            size="small"
            @update:model-value="setSide('top', $event)"
          />
          <span class="es-unit">{{ unit }}</span>
        </span>
      </div>
      <div class="es-row">
        <span class="es-row__label">与下一个模块</span>
        <span class="es-row__value">
          <ElInputNumber
            class="es-number es-number--bold"
            :model-value="sides.bottom"
            :min="-max"
            :max="max"
            :step="step"
            :controls="false"
            :value-on-clear="min"
            :disabled="disabled"
            aria-label="与下一个模块的距离"
            size="small"
            @update:model-value="setSide('bottom', $event)"
          />
          <span class="es-unit">{{ unit }}</span>
        </span>
      </div>
    </section>

    <section class="es-section">
      <h4 class="es-section__title">
        左右留白
      </h4>
      <div class="es-subhead">
        <span class="es-subhead__label">快捷设置</span>
        <span
          class="es-badge"
          :class="{ 'is-custom': isCustomActive }"
        >{{ activePresetLabel }}</span>
      </div>
      <div
        class="es-presets"
        role="radiogroup"
        aria-label="左右留白快捷设置"
      >
        <button
          v-for="preset in presetList"
          :key="preset.value"
          type="button"
          role="radio"
          class="es-preset"
          :class="{ 'is-active': isPresetActive(preset) }"
          :aria-checked="isPresetActive(preset)"
          :disabled="disabled"
          :title="`左右留白设为${preset.label}（${preset.value}${unit}）`"
          @click="applyPreset(preset.value)"
        >
          {{ preset.label }}
        </button>
        <button
          type="button"
          role="radio"
          class="es-preset"
          :class="{ 'is-active': isCustomActive }"
          :aria-checked="isCustomActive"
          :disabled="disabled"
          title="自定义左右留白"
          @click="useCustom"
        >
          自定义
        </button>
      </div>
      <div
        v-if="isCustomActive"
        class="es-row es-row--custom"
      >
        <span class="es-row__label">留白大小</span>
        <span class="es-row__value">
          <ElInputNumber
            class="es-number es-number--bold"
            :model-value="sides.left"
            :min="min"
            :max="max"
            :step="step"
            :controls="false"
            :value-on-clear="min"
            :disabled="disabled"
            aria-label="左右留白大小"
            size="small"
            @update:model-value="setHorizontal($event)"
          />
          <span class="es-unit">{{ unit }}</span>
        </span>
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import type { EdgeSpacingSide, EdgeSpacingSides, SpacingPreset } from './edgeSpacing'
import { ElInputNumber } from 'element-plus'
import { computed, ref, watch } from 'vue'
import {
  clampEdgeSpacing,
  DEFAULT_EDGE_SPACING_PRESETS,
  findHorizontalPreset,
  parseEdgeSpacing,
  serializeEdgeSpacing,
  setEdgeSpacingAxis,
  setEdgeSpacingSide,
} from './edgeSpacing'

const props = withDefaults(defineProps<{
  /** 左右留白的快捷预设，默认「无 / 小 / 中 / 大」，末尾会自动追加「自定义」 */
  presets?: SpacingPreset[]
  min?: number
  max?: number
  step?: number
  unit?: string
  disabled?: boolean
  /** 是否在顶部显示分割线，用于与上一个间距配置项拼接 */
  divider?: boolean
}>(), {
  presets: () => DEFAULT_EDGE_SPACING_PRESETS,
  min: 0,
  max: 999,
  step: 1,
  unit: 'px',
  disabled: false,
  divider: false,
})

const model = defineModel<string | number | EdgeSpacingSides | null>()

const sides = ref<EdgeSpacingSides>(parseEdgeSpacing(model.value))
const customMode = ref(!findHorizontalPreset(sides.value, props.presets ?? DEFAULT_EDGE_SPACING_PRESETS))
let lastEmitted: string | undefined

const presetList = computed(() => props.presets ?? DEFAULT_EDGE_SPACING_PRESETS)
const matchedPreset = computed(() => findHorizontalPreset(sides.value, presetList.value))
const isCustomActive = computed(() => customMode.value || !matchedPreset.value)
const activePresetLabel = computed(() => {
  if (isCustomActive.value)
    return '自定义'
  return matchedPreset.value?.label ?? '自定义'
})

watch(model, (value) => {
  if (value === lastEmitted)
    return
  sides.value = parseEdgeSpacing(value)
  customMode.value = !findHorizontalPreset(sides.value, presetList.value)
})

function isPresetActive(preset: SpacingPreset) {
  return !customMode.value && matchedPreset.value?.value === preset.value
}

function commit(next: EdgeSpacingSides) {
  sides.value = next
  const serialized = serializeEdgeSpacing(next, props.unit)
  lastEmitted = serialized
  model.value = serialized
}

function setSide(side: EdgeSpacingSide, value: number | null | undefined) {
  // 模块间距（与上一个 / 下一个模块）允许负值，范围与 max 对称
  const next = clampEdgeSpacing(value, -props.max, props.max)
  commit(setEdgeSpacingSide(sides.value, side, next))
}

function applyPreset(value: number) {
  customMode.value = false
  const next = clampEdgeSpacing(value, props.min, props.max)
  commit(setEdgeSpacingAxis(sides.value, 'horizontal', next))
}

function useCustom() {
  customMode.value = true
}

function setHorizontal(value: number | null | undefined) {
  const next = clampEdgeSpacing(value, props.min, props.max)
  commit(setEdgeSpacingAxis(sides.value, 'horizontal', next))
}
</script>

<style scoped>
.margin-spacing {
  width: 100%;
  color: var(--mpd-text-color-regular, #606266);
  font-size: 12px;
  line-height: 1.4;
}

.margin-spacing.is-divided {
  padding-top: 14px;
  border-top: 1px solid var(--mpd-border-color-lighter, #ebeef5);
}

.es-section + .es-section {
  margin-top: 14px;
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

.es-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 28px;
}

.es-row--custom {
  margin-top: 6px;
}

.es-row__label {
  color: var(--mpd-text-color-regular, #606266);
  font-size: 12px;
}

.es-row__value {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  gap: 4px;
}

.es-unit {
  color: var(--mpd-text-color-primary, #303133);
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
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

.es-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 10px;
  background: var(--mpd-color-primary-light-9, #ecf5ff);
  color: var(--mpd-color-primary, #4089ef);
  font-size: 11px;
  line-height: 1;
}

.es-badge.is-custom {
  background: var(--mpd-fill-color-light, #f5f7fa);
  color: var(--mpd-text-color-secondary, #909399);
}

.es-presets {
  display: flex;
  gap: 4px;
}

.es-preset {
  flex: 1 1 0;
  min-width: 0;
  height: 32px;
  padding: 0 4px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--mpd-text-color-primary, #303133);
  font-size: 12px;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
}

.es-preset:hover:not(:disabled):not(.is-active) {
  background: var(--mpd-fill-color-light, #f5f7fa);
}

.es-preset.is-active {
  background: var(--mpd-color-primary-light-9, #ecf5ff);
  color: var(--mpd-color-primary, #4089ef);
  font-weight: 600;
}

.es-preset:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.es-number {
  width: 46px;
}

.margin-spacing .es-number :deep(.mpd-input__wrapper) {
  padding: 0 2px;
  border-radius: 4px;
  background: transparent;
  box-shadow: none;
  transition: background-color 0.2s, box-shadow 0.2s;
}

.margin-spacing .es-number:hover :deep(.mpd-input__wrapper) {
  background: var(--mpd-fill-color-light, #f5f7fa);
}

.margin-spacing .es-number:focus-within :deep(.mpd-input__wrapper) {
  background: var(--mpd-bg-color, #fff);
  box-shadow: 0 0 0 1px var(--mpd-color-primary, #4089ef) inset;
}

.margin-spacing .es-number :deep(.mpd-input__inner) {
  padding: 0;
  color: var(--mpd-text-color-primary, #303133);
  font-size: 14px;
  font-weight: 600;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.margin-spacing .es-number :deep(input::-webkit-outer-spin-button),
.margin-spacing .es-number :deep(input::-webkit-inner-spin-button) {
  appearance: none;
  margin: 0;
}

.margin-spacing.is-disabled {
  opacity: 0.7;
}
</style>

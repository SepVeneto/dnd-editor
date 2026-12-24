<template>
  <ElInput
    v-if="config.type === 'input'"
    v-model="model"
    v-bind="config.attrs"
  />

  <ElSelect
    v-else-if="config.type === 'select'"
    v-model="model"
    :append-to="appendTo"
    v-bind="config.attrs"
  >
    <ElOption
      v-for="(item, index) in config.options"
      :key="index"
      v-bind="item"
    />
  </ElSelect>

  <ElRadioGroup
    v-else-if="config.type === 'radio' || config.type === 'radioButton'"
    v-model="model"
    v-bind="config.attrs"
  >
    <template v-if="config.type === 'radio'">
      <ElRadio
        v-for="item in config.options"
        :key="String(item.value)"
        v-bind="item"
      />
    </template>
    <template v-else-if="config.type === 'radioButton'">
      <ElRadioButton
        v-for="item in config.options"
        :key="String(item.value)"
        v-bind="item"
      />
    </template>
  </ElRadioGroup>

  <ElInputNumber
    v-else-if="config.type === 'number'"
    v-model="model"
    controls-position="right"
    v-bind="config.attrs"
  />

  <StyleNumber
    v-else-if="config.type === 'styleNumber'"
    v-model="model"
  />

  <MarginSpacing
    v-else-if="config.type === 'marginSpacing'"
    v-model="model"
    v-bind="config.attrs"
  />

  <PaddingSpacing
    v-else-if="config.type === 'paddingSpacing'"
    v-model="model"
    v-bind="config.attrs"
  />

  <ElSwitch
    v-else-if="config.type === 'switch'"
    v-model="model"
    v-bind="config.attrs"
  />

  <ElDatePicker
    v-else-if="config.type === 'datetimePicker'"
    v-model="model"
    :append-to="appendTo"
    v-bind="config.attrs"
  />

  <ColorPicker
    v-else-if="config.type === 'colorPicker'"
    v-model="model"
    :append-to="appendTo"
    :show-alpha="config.attrs?.showAlpha"
  />

  <ElCheckbox
    v-else-if="config.type === 'checkbox'"
    v-model="model"
    v-bind="config.attrs"
  />

  <component
    :is="RemoteRender"
    v-else-if="config.type === 'custom'"
    v-model="model"
    :config="config"
    :node="node"
    scope="config"
    :type="`${config.name}.config`"
    :data="data"
    v-bind="config.attrs"
  />

  <div v-else>
    unknown type: {{ (config as unknown as any).type }}
  </div>
</template>

<script lang="ts" setup>
import type { Node, SchemaItem } from '@sepveneto/dnde-core/class'
import { ElCheckbox, ElDatePicker, ElInput, ElInputNumber, ElOption, ElRadio, ElRadioButton, ElRadioGroup, ElSelect, ElSwitch } from 'element-plus'
import { computed, inject } from 'vue'
import { EditorKey, loadFromRemote } from '@/utils'
import ColorPicker from './ColorPicker.vue'
import MarginSpacing from './MarginSpacing.vue'
import PaddingSpacing from './PaddingSpacing.vue'
import StyleNumber from './StyleNumber.vue'

defineProps<{
  data: Record<string, any>
  config: SchemaItem
  node?: Node
}>()
const model = defineModel<any>({ required: true })

const RemoteRender = loadFromRemote('widgets', 'remote')
const ctx = inject(EditorKey)
const appendTo = computed(() => ctx!.root.value!)
</script>

---
title: 数据
---

# 数据

组件中的数据都是通过`schema`来定义的，其中`attributes`用来定义组件的属性，`stylesheet`用来定义组件的样式。

## 数据校验

支持`required`快速设置必填校验，同时也支持通过`rules`进行自定义校验。关于`rules`的用法，可以参见[element-plus](https://element-plus.org/zh-CN/component/form#%E8%A1%A8%E5%8D%95%E9%AA%8C%E8%AF%81)

## 默认值

通过`defaultValue`为 schema 字段设置默认值。加载旧数据或组件新增 schema 字段时，编辑器会只补齐缺失字段，不会覆盖已有数据；`key`支持嵌套路径。

```ts
const input = schema.input({
  label: '标题',
  key: 'title',
  defaultValue: '未命名',
})
```

## 示例

```ts
import { schema } from '@sepveneto/dnde-core'

const input = schema.input({
  label: '标题',
  key: 'title',
  formItem: { labelWidth: '80px' },
  required: true,
})
```

## 内置类型

| 类型 | 描述 |
| --- | --- |
| schema.input | 输入框 |
| schema.number | 数字输入框 |
| schema.checkbox | 复选框 |
| schema.select | 选择框，备选项通过`options`设置 |
| schema.radio | 单选框，备选项通过`options`设置 |
| schema.radioButton | 单选按钮，备选项通过`options`设置 |
| schema.switch | 开关 |
| schema.time | 时间选择器 |
| schema.color | 颜色选择器 |
| schema.styleNumber | 样式数字输入框，可切换「自适应 / 自定义」 |
| schema.marginSpacing | 外边距配置：含「模块间距」与「左右留白（快捷预设）」 |
| schema.paddingSpacing | 内边距配置：含「内容内边距（四边统一 + 内容预览）」 |
| schema.custom | 自定义类型，需要生产者提供对应的配置组件 |
| schema.topbar | 标记该项为顶部导航栏开关，供页面根节点使用 |

## 内边距 / 外边距

`schema.marginSpacing` 与 `schema.paddingSpacing` 是面向不熟悉 CSS 的运营人员的两个独立 schema 配置项：

- **`schema.marginSpacing`**：`模块间距` 提供「与上一个模块」（`margin-top`）和「与下一个模块」（`margin-bottom`）两个独立数值，支持负值（范围 `-max` ~ `max`）；`左右留白` 通过快捷设置「无 / 小 / 中 / 大 / 自定义」成对设置 `margin-left` 与 `margin-right`，右上角徽标显示当前档位。
- **`schema.paddingSpacing`**：`内容内边距` 提供「四边统一」开关和内容预览，预览中可直接编辑上、右、下、左四边数值；开启统一时修改任意一边会同步其余三边。

配置值以 CSS 简写字符串保存（如 `8px`、`8px 16px`），可直接作为节点样式生效。

```ts
const margin = schema.marginSpacing({
  attrs: {
    // 可选，覆盖默认预设；未传时为 无 0 / 小 8 / 中 16 / 大 24，末尾自动追加「自定义」
    presets: [
      { label: '小', value: 8 },
      { label: '中', value: 16 },
      { label: '大', value: 24 },
    ],
  },
})

const padding = schema.paddingSpacing()
```

它们是普通的 schema 配置项，直接放进组件的 `attributes` 或 `stylesheet` 即可，不需要单独注册面板。`label`、`key` 和 `formItem.labelWidth` 由内部固定：`label` 为空字符串，`key` 分别为 `margin` 与 `padding`，`labelWidth` 为 `0px`，调用方无需也不能覆盖。两者共同支持 `min`（默认 `0`）、`max`（默认 `999`）、`step`（默认 `1`）、`unit`（默认 `px`）、`disabled` 和 `divider`（在顶部显示分割线，便于与上一个配置项拼接）；`marginSpacing` 额外支持 `presets`。

## 自定义类型

当内置类型无法满足需求时，可以通过`schema.custom`自定义类型。它会按 `${type}.config.vue` 在生产者中查找并加载配置组件：

```ts
const richText = schema.custom({
  type: 'richText',
  label: '内容',
  key: 'content',
})
```

## 联动配置

`select`、`radio`、`radioButton`支持通过`link`根据当前值动态追加配置项：

```ts
const type = schema.select({
  label: '类型',
  key: 'type',
  options: [{ label: '图片', value: 'image' }],
  link: {
    image: [
      schema.input({ label: '图片地址', key: 'imageUrl' }),
    ],
  },
})
```

## 类型定义

``` ts twoslash
import type {
  CheckboxProps,
  ColorPickerProps,
  DatePickerProps,
  FormItemProps,
  FormItemRule,
  InputNumberProps,
  InputProps,
  RadioGroupProps,
  SelectProps,
  SwitchProps,
} from 'element-plus'
import type { Option, RadioButtonOption, RadioOption } from '@sepveneto/dnde-core/class'

/** 通过 schema.* 创建配置项时的入参 */
interface BaseConfig {
  /**
   * 标签文本
   */
  label: string
  /**
   * 数据键名，支持 `${key}.${key}` 形式的嵌套路径
   */
  key: string
  /**
   * 数据缺失时用于补齐旧数据的默认值
   */
  defaultValue?: unknown
  /**
   * 对于这个属性的提示信息
   */
  tips?: string
  /**
   * 表单域的属性
   */
  formItem?: Partial<FormItemProps>
  /**
   * 是否必填，可以是一个字符串（作为错误提示）
   */
  required?: boolean | string
  /**
   * 具体的表单校验规则
   */
  rules?: FormItemRule | FormItemRule[]
}

interface SchemaItemBase {
  label: string
  key: string
  defaultValue?: unknown
  formItem?: Partial<FormItemProps>
  rules?: FormItemRule | FormItemRule[]
}
interface SchemaItemInput extends SchemaItemBase { type: 'input', attrs?: InputProps }
interface SchemaItemNumber extends SchemaItemBase { type: 'number', attrs?: InputNumberProps }
interface SchemaItemCheckbox extends SchemaItemBase { type: 'checkbox', attrs?: CheckboxProps }
interface SchemaItemSwitch extends SchemaItemBase { type: 'switch', attrs?: SwitchProps }
interface SchemaItemDatetimePicker extends SchemaItemBase { type: 'datetimePicker', attrs?: DatePickerProps }
interface SchemaItemColorPicker extends SchemaItemBase { type: 'colorPicker', attrs?: ColorPickerProps }
interface SchemaItemStyleNumber extends SchemaItemBase { type: 'styleNumber' }
interface SpacingPreset {
  label: string
  value: number
}
interface SpacingBaseAttrs {
  min?: number
  max?: number
  step?: number
  unit?: string
  disabled?: boolean
  divider?: boolean
}
interface MarginSpacingAttrs extends SpacingBaseAttrs {
  /** 快捷预设，默认 无 0 / 小 8 / 中 16 / 大 24 */
  presets?: SpacingPreset[]
}
type PaddingSpacingAttrs = SpacingBaseAttrs
interface SchemaItemMarginSpacing extends SchemaItemBase {
  type: 'marginSpacing'
  attrs?: MarginSpacingAttrs
}
interface SchemaItemPaddingSpacing extends SchemaItemBase {
  type: 'paddingSpacing'
  attrs?: PaddingSpacingAttrs
}
interface SchemaItemSelect extends SchemaItemBase {
  type: 'select'
  options?: Option[]
  attrs?: SelectProps
  link?: Record<string | number, SchemaItem[]>
}
interface SchemaItemRadio extends SchemaItemBase {
  type: 'radio'
  options?: RadioOption[]
  attrs?: RadioGroupProps
  link?: Record<string | number, SchemaItem[]>
}
interface SchemaItemRadioButton extends SchemaItemBase {
  type: 'radioButton'
  options?: RadioButtonOption[]
  attrs?: RadioGroupProps
  link?: Record<string | number, SchemaItem[]>
}
interface SchemaItemCustom extends SchemaItemBase {
  type: 'custom'
  /** 对应生产者中的 `${name}.config.vue` */
  name: string
  attrs?: Record<string, any>
}

type SchemaItem = SchemaItemInput
  | SchemaItemNumber
  | SchemaItemCheckbox
  | SchemaItemSwitch
  | SchemaItemSelect
  | SchemaItemRadio
  | SchemaItemRadioButton
  | SchemaItemDatetimePicker
  | SchemaItemColorPicker
  | SchemaItemStyleNumber
  | SchemaItemMarginSpacing
  | SchemaItemPaddingSpacing
  | SchemaItemCustom
```

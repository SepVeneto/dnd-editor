import type { Rule } from 'async-validator'
import type {
  CheckboxProps,
  ColorPickerProps,
  DatePickerProps,
  ElOption,
  ElRadio,
  ElRadioButton,
  FormItemProps,
  FormItemRule,
  InputNumberProps,
  InputProps,
  RadioGroupProps,
  radioOptionProp,
  SelectOptionProps,
  SelectProps,
  SwitchProps,
} from 'element-plus'
import type { FieldScope } from '@/capability'
import type { IWidget } from '@/types'
import Validator from 'async-validator'
import cloneDeep from 'lodash/cloneDeep.js'

export type Option = InstanceType<typeof ElOption>['$props']
export type RadioOption = InstanceType<typeof ElRadio>['$props']
export type RadioButtonOption = InstanceType<typeof ElRadioButton>['$props']

interface SchemaItemBase {
  /** @private */
  _role?: string
  label: string
  key: string
  /** 数据缺失时用于补齐旧数据的默认值 */
  defaultValue?: unknown
  /** Capability range used by DSL scope validation. */
  scope?: FieldScope
  /** A field may be discovered but not written by the configuration Agent. */
  readOnly?: boolean
  /** 字段标签旁的提示信息 */
  tips?: string
  formItem?: Partial<FormItemProps>
  rules?: FormItemRule | FormItemRule[]
}
interface SchemaItemInput extends SchemaItemBase { type: 'input', attrs?: InputProps }
interface SchemaItemSelect extends SchemaItemBase {
  type: 'select'
  options?: Option[]
  attrs?: SelectProps
  link?: Record<string | number, SchemaItem[]>
}
interface SchemaItemNumber extends SchemaItemBase { type: 'number', attrs?: InputNumberProps }
interface SchemaItemSwitch extends SchemaItemBase { type: 'switch', attrs?: SwitchProps }
interface SchemaItemDatetimePicker extends SchemaItemBase { type: 'datetimePicker', attrs?: DatePickerProps }
interface SchemaItemColorPicker extends SchemaItemBase { type: 'colorPicker', attrs?: ColorPickerProps }
interface SchemaItemCheckbox extends SchemaItemBase { type: 'checkbox', attrs?: CheckboxProps }
export interface SchemaItemCustom extends SchemaItemBase {
  type: 'custom'
  name: string
  attrs?: Record<string, any>
}
interface SchemaItemStyleNumber extends SchemaItemBase {
  type: 'styleNumber'
}
export interface SpacingPreset {
  label: string
  value: number
}
interface SpacingBaseAttrs {
  /** 最小值，默认 0 */
  min?: number
  /** 最大值，默认 999 */
  max?: number
  /** 步进值，默认 1 */
  step?: number
  /** 数值单位，默认 px */
  unit?: string
  /** 是否禁用编辑 */
  disabled?: boolean
  /** 是否在顶部显示分割线，用于与上一个间距配置项拼接 */
  divider?: boolean
}
export interface MarginSpacingAttrs extends SpacingBaseAttrs {
  /** 左右留白的快捷预设，默认「无 / 小 / 中 / 大」，末尾会自动追加「自定义」 */
  presets?: SpacingPreset[]
}
export type PaddingSpacingAttrs = SpacingBaseAttrs
interface SchemaItemMarginSpacing extends SchemaItemBase {
  type: 'marginSpacing'
  attrs?: MarginSpacingAttrs
}
interface SchemaItemPaddingSpacing extends SchemaItemBase {
  type: 'paddingSpacing'
  attrs?: PaddingSpacingAttrs
}
interface SchemaItemRadio extends SchemaItemBase {
  type: 'radio'
  attrs?: RadioGroupProps
  options?: RadioOption[]
  link?: Record<string | number, SchemaItem[]>
}
interface SchemaItemRadioButton extends SchemaItemBase {
  type: 'radioButton'
  attrs?: RadioGroupProps
  options?: RadioButtonOption[]
  link?: Record<string | number, SchemaItem[]>
}

export type SchemaItem = SchemaItemInput
  | SchemaItemSelect
  | SchemaItemNumber
  | SchemaItemSwitch
  | SchemaItemCustom
  | SchemaItemStyleNumber
  | SchemaItemMarginSpacing
  | SchemaItemPaddingSpacing
  | SchemaItemRadio
  | SchemaItemRadioButton
  | SchemaItemDatetimePicker
  | SchemaItemColorPicker
  | SchemaItemCheckbox

export class Widget {
  public name: string
  public view: string
  public _data: IWidget
  public container: IWidget['container']

  constructor(widget: IWidget) {
    this._data = cloneDeep(widget)
    this.name = widget._name
    this.view = widget._view
    this.container = widget.container
  }

  clone(): Widget {
    return new Widget(this._data)
  }

  get icon(): string | undefined {
    return this._data._icon
  }

  get props(): SchemaItem[] {
    return this._data.schema?.props || []
  }

  get style(): SchemaItem[] {
    return this._data.schema?.style || []
  }

  get defaultStyle() {
    return this._data.style
  }

  get defaultData() {
    return this._data.data
  }

  get agent() {
    return this._data.agent
  }

  get draggable() {
    return this._data.meta?.draggable ?? true
  }

  get isFixed() {
    const fixed = this._data.meta?.fixed
    if (fixed === true) {
      return 'header'
    }
    else {
      return fixed
    }
  }

  get visible() {
    return this._data.meta?.visible ?? true
  }

  get validatorProps() {
    const _rules = this._data.schema?.props?.reduce<Record<string, Rule>>((all, curr) => {
      all[curr.key] = curr.rules || []
      return all
    }, {}) || {}
    const validator = new Validator(_rules)
    return validator
  }

  get validatorStyle() {
    const _rules = this._data.schema?.style?.reduce<Record<string, Rule>>((all, curr) => {
      all[curr.key] = curr.rules || []
      return all
    }, {}) || {}
    const validator = new Validator(_rules)
    return validator
  }
}

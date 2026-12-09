// 表单：类型 + 假数据

import type { DatePickerType, FormItemRule, InputType } from 'element-plus'
import type { OperateItem } from '@/components/table/mockdata'
import type { FilePreviewType } from '@/components/file/mockdata'
import { phone, required } from '@/assets/ts/rules'

export type { OperateItem }

// 标签位置：整体和表单项共用
export type FormLabelPos = 'left' | 'right' | 'top'

// 选项：select / radio / checkbox 用
export interface FormList {
  label: string
  value: string | number
}

// 表单数据结构：字段名 -> 值
export type FormModel = Record<string, any>

// 1. 抽离公共属性
interface BaseFormItem {
  label: string // 必传：标签文字
  key?: string // 字段名，对应 data 里的字段；不传就用 label 当字段名
  width?: string // 单独指定这一项的宽度，如 '100%'；不传用组件的 formItemWidth
  label_pos?: FormLabelPos // 标签位置，默认 left
  rules?: FormItemRule[] // 校验规则，不传就是非必填
  icon?: string // label 前的小图标，对应 assets/img/formIcon 下的文件名，如 name.svg
  disabled?: boolean //禁用
}

// 2. 根据类型定义专属属性（placeholder 只有输入框 / 下拉 / 日期才有）
interface InputItem extends BaseFormItem {
  eltype?: 'input'
  datatype?: InputType
  line?: number // 行数，仅 textarea 有效，默认 3
  maxlength?: string | number
  min?: string | number
  max?: string | number
  step?: number // 步长，仅 number 有效
  placeholder?: string // 占位文字，默认空
}

interface SelectItem extends BaseFormItem {
  eltype: 'select'
  list: FormList[] // 必传
  multiple?: boolean // 是否多选
  allowCreate?: boolean // 是否允许创建新选项，默认 false
  placeholder?: string // 占位文字，默认空
}

interface RadioItem extends BaseFormItem {
  eltype: 'radio'
  list: FormList[] // 必传
}

interface CheckboxItem extends BaseFormItem {
  eltype: 'checkbox'
  list: FormList[] // 必传
}

interface DateItem extends BaseFormItem {
  eltype: 'date'
  datatype?: DatePickerType // date / datetime / month / year / daterange / datetimerange ...
  format?: string // 显示格式，如 'YYYY-MM-DD'
  placeholder?: string // 占位文字，默认空
}

interface SwitchItem extends BaseFormItem {
  eltype: 'switch'
}

interface FileItem extends BaseFormItem {
  eltype: 'file'
  limit?: number // 上传数量限制；为 1 时只能单选，否则多选
  drag?: boolean // 是否支持拖拽上传
  explain?: string // 上传区下方的说明文字
  preview_type?: FilePreviewType // 文件列表的预览形式
  accept?: string // 可选文件类型，如 '.jpg,.png'
}

// 3. 导出一个终极类型（TS 会在写代码时根据 eltype 自动识别对应属性）
export type FormItem =
  | InputItem
  | SelectItem
  | RadioItem
  | CheckboxItem
  | DateItem
  | SwitchItem
  | FileItem

// 组件内部用的宽类型：所有类型的属性并集（可选），模板里才能统一访问
// （业务侧写配置用上面的 FormItem，组件入参用这个）
export type FormItemField = BaseFormItem & {
  eltype?: FormItem['eltype']
  datatype?: DatePickerType | InputType
  line?: number
  list?: FormList[]
  multiple?: boolean
  allowCreate?: boolean
  format?: string
  placeholder?: string // 仅 input / select / date 会用到
  maxlength?: string | number
  min?: string | number
  max?: string | number
  step?: number
  limit?: number
  drag?: boolean
  explain?: string
  preview_type?: FilePreviewType
  accept?: string
}

// 常用预设：保存 / 取消（组件本身默认不带按钮，需要时自己传 operate）
export const formOperate: OperateItem[] = [
  { label: '保存', type: 'primary' },
  { label: '取消', type: 'info' },
]

// 默认表单项
export const formItems: FormItem[] = [
  {
    label: '姓名',
    key: 'name',
    eltype: 'input',
    icon: 'name.svg',
    rules: [required('姓名必填')],
  },
  {
    label: '手机号',
    key: 'mobile',
    eltype: 'input',
    icon: 'phone.svg',
    rules: [required('手机号必填'), phone],
  },
  { label: '岗位', key: 'post', eltype: 'input', icon: 'duty.svg' },
  {
    label: '入职日期',
    key: 'entryDate',
    eltype: 'date',
    datatype: 'date',
    format: 'YYYY-MM-DD',
    placeholder: '请选择日期',
  },
  {
    label: '上班时间',
    key: 'workTime',
    eltype: 'date',
    datatype: 'datetimerange',
    format: 'YYYY-MM-DD HH',
  },
  {
    label: '部门',
    key: 'dept',
    eltype: 'select',
    icon: 'dept.svg',
    list: [
      { label: '研发部', value: 'rd' },
      { label: '产品部', value: 'pd' },
      { label: '市场部', value: 'mk' },
    ],
  },
  {
    label: '城市',
    key: 'city',
    eltype: 'select',
    icon: 'city.svg',
    multiple: true,
    list: [
      { label: '北京', value: 'bj' },
      { label: '上海', value: 'sh' },
      { label: '广州', value: 'gz' },
      { label: '深圳', value: 'sz' },
    ],
  },
  {
    label: '性别',
    key: 'gender',
    eltype: 'radio',
    list: [
      { label: '男', value: 'male' },
      { label: '女', value: 'female' },
    ],
  },
  {
    label: '爱好',
    key: 'hobby',
    eltype: 'checkbox',
    list: [
      { label: '阅读', value: 'read' },
      { label: '运动', value: 'sport' },
      { label: '音乐', value: 'music' },
    ],
  },
  {
    label: '备注',
    key: 'remark',
    eltype: 'input',
    datatype: 'textarea',
    width: '100%',
    line: 4,
    label_pos: 'top',
  },
]

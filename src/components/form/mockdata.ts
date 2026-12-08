// 表单：类型 + 假数据

import type { DatePickerType, FormItemRule } from 'element-plus'
import type { OperateItem } from '@/components/table/mockdata'
import { phone, required } from '@/assets/ts/rules'

export type { OperateItem }

// 控件类型：input / textarea / select / radio / checkbox / date / switch
export type FormFieldType =
  | 'input'
  | 'textarea'
  | 'select'
  | 'radio'
  | 'checkbox'
  | 'date'
  | 'switch'

// 选项：select / radio / checkbox 用
export interface FormList {
  label: string
  value: string | number
}

// 表单数据结构：字段名 -> 值
export type FormModel = Record<string, any>

export interface FormItem {
  label: string // 必传：标签文字
  key: string // 必传：字段名，对应 data 里的字段
  width?: string // 单独指定这一项的宽度，如 '100%'；不传用组件的 formItemWidth
  type?: FormFieldType // 控件类型，默认 input
  line?: number // 行数，仅 textarea 有效，默认 3
  label_pos?: 'left' | 'right' | 'top' // 标签位置，默认 right
  rules?: FormItemRule[] // 校验规则，不传就是非必填
  list?: FormList[] // 选项，select / radio / checkbox 用
  multiple?: boolean // 是否多选，仅 select 有效
  placeholder?: string // 占位文字，默认空
  datetype?: DatePickerType // 日期控件的具体类型，仅 date 有效，默认 'date'，可传 'datetime' / 'month' / 'daterange' 等
  format?: string // 日期显示格式，仅 date 有效，如 'YYYY-MM-DD'
}

// 常用预设：保存 / 取消（组件本身默认不带按钮，需要时自己传 operate）
export const formOperate: OperateItem[] = [
  { label: '保存', type: 'primary' },
  { label: '取消', type: 'info' },
]

// 默认表单项
export const formItems: FormItem[] = [
  { label: '姓名', key: 'name', type: 'input', rules: [required('姓名必填')] },
  { label: '手机号', key: 'mobile', type: 'input', label_pos: 'left', rules: [required('手机号必填'), phone] },
  { label: '岗位', key: 'post', type: 'input' },
  { label: '入职日期', key: 'entryDate', type: 'date', format: 'YYYY-MM-DD', placeholder: '请选择日期' },
  { label: '上班时间', key: 'workTime', type: 'date', datetype: 'datetimerange', format: 'YYYY-MM-DD HH' },
  {
    label: '部门',
    key: 'dept',
    type: 'select',
    list: [
      { label: '研发部', value: 'rd' },
      { label: '产品部', value: 'pd' },
      { label: '市场部', value: 'mk' },
    ],
  },
  {
    label: '城市',
    key: 'city',
    type: 'select',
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
    type: 'radio',
    list: [
      { label: '男', value: 'male' },
      { label: '女', value: 'female' },
    ],
  },
  {
    label: '爱好',
    key: 'hobby',
    type: 'checkbox',
    list: [
      { label: '阅读', value: 'read' },
      { label: '运动', value: 'sport' },
      { label: '音乐', value: 'music' },
    ],
  },
  { label: '备注', key: 'remark', type: 'textarea', width: '100%', line: 4, label_pos: 'top' },
]

<template>
  <div class="page-split">
    <!-- 左侧：被配置的表单 -->
    <Form
      ref="mainFormRef"
      :item-array="items"
      :data="formData"
      :operate="[{ label: '校验', type: 'primary' }]"
      @operate-click="onValidate"
    />

    <!-- 右侧：功能面板，显隐和尺寸跟表格页一样 -->
    <Panel title="功能面板">
      <Table
        height="200px"
        size="small"
        :columns="[{ prop: 'label', label: '表单项' }]"
        :data="items"
        :operate="[
          { label: '编辑', type: 'primary' },
          { label: '删除', type: 'danger' },
        ]"
        :page-config="{ show: false, total: 0 }"
        :default-sort="{ prop: '', order: 'ascending' }"
        @operate-click="onOperateClick"
      />

      <!-- 表格下面常驻表单项配置，切换编辑/新增只改数据，不隐藏 -->
      <div class="panel-subhead">
        <span class="panel-subtitle">{{ editorIndex === -1 ? '新增表单项' : '编辑表单项' }}</span>
        <el-button class="add-btn" type="primary" @click="openEditor(-1)">新增</el-button>
      </div>

      <Form
        style="flex:1"
        ref="editorRef"
        :key="editorKey"
        :item-array="configItems"
        :data="editing"
        :operate="formOperate"
        label-width="80px"
        form-item-width="100%"
        @operate-click="({ label }) => (label === '保存' ? onSave() : onCancel())"
      />
    </Panel>
  </div>
</template>

<script setup lang="ts">
import type { FormItemRule } from 'element-plus'
import Form from '@/components/form/index.vue'
import Table from '@/components/table/index.vue'
import Panel from '@/components/Panel.vue'
import {
  formItems,
  formOperate,
  type FormItem,
  type FormList,
} from '@/components/form/mockdata'
import { phone, price, required } from '@/assets/ts/rules'

// 主表单：从 mockdata 拷一份，配置面板里改动的是这份数据
const items = ref<FormItem[]>([...formItems])
const formData = reactive<Record<string, any>>({})

// 类型自己的字段：根据所选 type 决定显示哪些
const typeFields = (type: string): FormItem[] => {
  const placeholderField: FormItem = { label: '占位文字', key: 'placeholder', type: 'input' }
  const listField: FormItem = {
    label: '选项',
    key: 'list',
    type: 'textarea',
    line: 3,
    placeholder: '每行一个，label:value',
  }

  switch (type) {
    case 'textarea':
      return [{ label: '行数', key: 'line', type: 'input', placeholder: '默认 3' }, placeholderField]
    case 'select':
      return [
        { label: '多选', key: 'multiple', type: 'switch' },
        listField,
        placeholderField,
      ]
    case 'radio':
    case 'checkbox':
      return [listField]
    case 'date':
      return [
        {
          label: '日期类型',
          key: 'datetype',
          type: 'select',
          list: [
            { label: '日期', value: 'date' },
            { label: '日期时间', value: 'datetime' },
            { label: '月份', value: 'month' },
            { label: '年份', value: 'year' },
            { label: '日期区间', value: 'daterange' },
            { label: '日期时间区间', value: 'datetimerange' },
          ],
        },
        { label: '日期格式', key: 'format', type: 'input', placeholder: '如 YYYY-MM-DD' },
        placeholderField,
      ]
    case 'switch':
      return []
    default:
      return [placeholderField]
  }
}

// 配置表单：公共字段 → 类型 → 类型相关字段
const configItems = computed<FormItem[]>(() => [
  { label: '名称', key: 'label', type: 'input', rules: [required('请输入名称')] },
  { label: '字段', key: 'key', type: 'input', rules: [required('请输入字段名')] },
  { label: '宽度', key: 'width', type: 'input', placeholder: '如 50% / 100%' },
  {
    label: '标签位置',
    key: 'label_pos',
    type: 'select',
    list: [
      { label: '左对齐', value: 'left' },
      { label: '右对齐', value: 'right' },
      { label: '顶部', value: 'top' },
    ],
  },
  {
    label: '校验',
    key: 'rules',
    type: 'select',
    list: [
      { label: '不限', value: 'none' },
      { label: '必填', value: 'required' },
      { label: '手机号', value: 'phone' },
      { label: '金额大于 0', value: 'price' },
    ],
  },
  {
    label: '类型',
    key: 'type',
    type: 'select',
    list: [
      { label: '输入框', value: 'input' },
      { label: '多行文本', value: 'textarea' },
      { label: '下拉', value: 'select' },
      { label: '单选', value: 'radio' },
      { label: '多选', value: 'checkbox' },
      { label: '日期', value: 'date' },
      { label: '开关', value: 'switch' },
    ],
  },
  ...typeFields(editing.value.type ?? 'input'),
])

// 校验下拉值 -> 规则
const rulesOf = (value: string): FormItemRule[] =>
  value === 'required'
    ? [required()]
    : value === 'phone'
      ? [phone]
      : value === 'price'
        ? [price]
        : []

// 选项：文本 <-> FormList[]
const stringifyList = (list?: FormList[]) =>
  (list ?? []).map((opt) => `${opt.label}:${opt.value}`).join('\n')

const parseList = (text: string): FormList[] =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, value] = line.split(/[:：]/)
      return { label: (label ?? '').trim(), value: (value ?? label ?? '').trim() }
    })

// 校验规则 -> 下拉值
const rulesToValue = (rules?: FormItemRule[]) => {
  if (!rules?.length) return 'none'
  if (rules.some((rule) => rule.required)) return 'required'
  if (rules.some((rule) => rule.pattern)) return 'phone'
  if (rules.some((rule) => rule.min !== undefined)) return 'price'
  return 'none'
}

// 这一项的值是不是数组：多选（checkbox）下拉（select + multiple）日期区间
const isArrayValue = (item?: FormItem) =>
  item?.type === 'checkbox' ||
  (item?.type === 'select' && Boolean(item?.multiple)) ||
  (item?.type === 'date' && Boolean(item?.datetype?.includes('range')))

// 值类型变了就转换，避免字符串 / 数组混用
const convertValue = (value: any, toArray: boolean) => {
  if (toArray) return Array.isArray(value) ? value : value ? [value] : []
  return Array.isArray(value) ? (value[0] ?? '') : value
}

// 配置表单初始数据（新增时的空值）
const blankEditor = () => ({
  label: '',
  key: '',
  type: 'input',
  width: '',
  label_pos: 'left',
  line: '',
  placeholder: '',
  datetype: 'date',
  format: '',
  multiple: false,
  list: '',
  rules: 'none',
})

const editorIndex = ref(-1) // -1 表示新增，其余为编辑的下标
const editing = ref<Record<string, any>>(blankEditor())
const editorKey = ref(0)
const mainFormRef = ref<InstanceType<typeof Form>>()
const editorRef = ref<InstanceType<typeof Form>>()

// 切换新增 / 编辑：只换数据（重新挂载拿到新值），区域一直显示
const openEditor = (index: number) => {
  const item = items.value[index]

  editorIndex.value = item ? index : -1
  editing.value = item
    ? {
        label: item.label,
        key: item.key,
        type: item.type ?? 'input',
        width: item.width ?? '',
        label_pos: item.label_pos ?? 'left',
        line: item.line ? String(item.line) : '',
        placeholder: item.placeholder ?? '',
        datetype: item.datetype ?? 'date',
        format: item.format ?? '',
        multiple: Boolean(item.multiple),
        list: stringifyList(item.list),
        rules: rulesToValue(item.rules),
      }
    : blankEditor()
  editorKey.value += 1
}

const onOperateClick = ({ label, row }: { label: string; row: FormItem | any }) => {
  const index = items.value.indexOf(row)

  if (label === '删除') {
    if (index > -1) items.value.splice(index, 1)
    items.value = [...items.value]
    openEditor(-1)
    return
  }

  openEditor(index)
}

const onSave = async () => {
  const e = editing.value

  // 只保留有意义的字段，其余置空
  const next: FormItem = {
    label: e.label,
    key: e.key,
    type: e.type,
    width: e.width || undefined,
    label_pos: e.label_pos || undefined,
    line: e.line ? Number(e.line) : undefined,
    placeholder: e.placeholder || undefined,
    datetype: e.type === 'date' ? e.datetype || 'date' : undefined,
    format: e.type === 'date' ? e.format || undefined : undefined,
    multiple: e.type === 'select' ? Boolean(e.multiple) : undefined,
    list: parseList(e.list),
    rules: rulesOf(e.rules),
  }

  if (editorIndex.value === -1) {
    items.value.push(next)
    formData[next.key] = isArrayValue(next) ? [] : ''
    // 保存后继续待在这一项上，再次保存是更新而不是重复新增
    editorIndex.value = items.value.length - 1
  } else {
    const old = items.value[editorIndex.value]
    const oldKey = old.key
    const toArray = isArrayValue(next)

    items.value[editorIndex.value] = next

    // 单选 <-> 多选（或日期区间）切换时，值要从字符串换成数组、反之亦然
    if (oldKey !== next.key) {
      formData[next.key] = convertValue(formData[oldKey], toArray)
      delete formData[oldKey]
    } else if (isArrayValue(old) !== toArray) {
      formData[next.key] = convertValue(formData[next.key], toArray)
    }
  }

  items.value = [...items.value]
}

// 取消：把数据恢复成当前项（新增则清空），区域不隐藏
const onCancel = () => openEditor(editorIndex.value)

const onValidate = async () => {
  const valid = await mainFormRef.value?.validate()
  valid ? ElMessage.success('校验通过') : ElMessage.warning('请检查表单')
}
</script>
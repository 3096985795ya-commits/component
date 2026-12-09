<template>
  <div class="page-split">
    <!-- 左侧：被配置的表单 -->
    <Form
      ref="mainFormRef"
      :item-array="items"
      :data="formData"
      :label-width="globalConfig.labelWidth"
      :form-item-width="globalConfig.formItemWidth"
      :label-pos="globalConfig.labelPos"
      :operate="[{ label: '校验', type: 'primary' }]"
      @operate-click="onValidate"
    />

    <!-- 右侧：功能面板，显隐和尺寸跟表格页一样 -->
    <Panel title="功能面板">
      <!-- ① 整体配置 -->
      <div class="panel-subhead">
        <span class="panel-subtitle">整体配置</span>
      </div>

      <Form
        :item-array="globalItems"
        :data="globalConfig"
        label-width="80px"
        form-item-width="100%"
      />

      <!-- ② 表单项配置：标题 + 说明文字放在表格上面 -->
      <div class="panel-subhead">
        <span class="panel-subtitle">表单项配置</span>

        <div class="subhead-btns">
          <!-- 看表格时：新增；切到表单时：保存 / 取消 -->
          <template v-if="!editorVisible">
            <el-button class="add-btn" type="primary" @click="openEditor(-1)">新增</el-button>
          </template>
          <template v-else>
            <el-button class="add-btn" type="primary" @click="onSave">保存</el-button>
            <el-button class="cancel-btn" @click="onCancel">取消</el-button>
          </template>
        </div>
      </div>

      <p class="explain">
        要添加图标需要传入 assets/img/formIcon 文件夹下的图片名称，比如 name.svg
      </p>

      <!-- 默认看表格（占满剩余空间、超出内部滚动）；点新增 / 编辑后换成表单 -->
      <div v-if="!editorVisible" class="panel-fill">
        <Table
          height="100%"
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
      </div>

      <!-- 新增 / 编辑：显示表单，保存或取消后回到表格 -->
      <Form
        v-else
        style="flex:1"
        ref="editorRef"
        :key="editorKey"
        :item-array="configItems"
        :data="editing"
        label-width="80px"
        form-item-width="100%"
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
  type FormItemField,
  type FormLabelPos,
  type FormList,
} from '@/components/form/mockdata'
import { phone, price, required } from '@/assets/ts/rules'

// 主表单：从 mockdata 拷一份，配置面板里改动的是这份数据
const items = ref<FormItemField[]>([...formItems])
const formData = reactive<Record<string, any>>({})

// 整体配置：表单项宽度 / 标签宽度 / 标签位置（表单项自己定义了就以表单项为准）
const globalItems: FormItemField[] = [
  { label: '表单项宽度', key: 'formItemWidth', eltype: 'input', placeholder: "如 '100%" },
  { label: '标签宽度', key: 'labelWidth', eltype: 'input', placeholder: "如 '如110px'" },
  {
    label: '标签位置',
    key: 'labelPos',
    eltype: 'select',
    list: [
      { label: '左对齐', value: 'left' },
      { label: '右对齐', value: 'right' },
      { label: '顶部', value: 'top' },
    ],
  },
]

const globalConfig = reactive<{
  formItemWidth: string
  labelWidth: string
  labelPos: FormLabelPos
}>({
  formItemWidth: 'calc(50% - 6px)',
  labelWidth: '110px',
  labelPos: 'left',
})

// 类型自己的字段：根据所选 eltype（input 还要看 datatype）决定显示哪些
const typeFields = (eltype: string, datatype: string): FormItemField[] => {
  const placeholderField: FormItemField = { label: '占位文字', key: 'placeholder', eltype: 'input' }
  const listField: FormItemField = {
    label: '选项',
    key: 'list',
    eltype: 'input',
    datatype: 'textarea',
    line: 3,
    placeholder: '每行一个，label:value',
  }

  switch (eltype) {
    case 'input':
      return [
        // 1. 形式
        {
          label: '形式',
          key: 'datatype',
          eltype: 'select',
          list: [
            { label: '单行文本', value: 'text' },
            { label: '多行文本', value: 'textarea' },
            { label: '数字', value: 'number' },
            { label: '密码', value: 'password' },
          ],
        },
        // 2. 占位文字
        placeholderField,
        // 3. 最大长度：除数字 / 密码外才有
        ...(datatype === 'number' || datatype === 'password'
          ? []
          : ([
              { label: '最大长度', key: 'maxlength', eltype: 'input', placeholder: '如 20' },
            ] as FormItemField[])),
        // 4. 行数：多行文本才有
        ...(datatype === 'textarea'
          ? ([{ label: '行数', key: 'line', eltype: 'input', placeholder: '默认 3' }] as FormItemField[])
          : []),
        // 5. 最小值 / 最大值 / 步长：数字才有
        ...(datatype === 'number'
          ? ([
              { label: '最小值', key: 'min', eltype: 'input', placeholder: '如 0' },
              { label: '最大值', key: 'max', eltype: 'input', placeholder: '如 100' },
              { label: '步长', key: 'step', eltype: 'input', placeholder: '如 1' },
            ] as FormItemField[])
          : []),
      ]
    case 'select':
      return [
        { label: '多选', key: 'multiple', eltype: 'switch' },
        { label: '允许创建', key: 'allowCreate', eltype: 'switch' },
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
          key: 'datatype',
          eltype: 'select',
          list: [
            { label: '年份', value: 'year' },
            { label: '月份', value: 'month' },
            { label: '日期', value: 'date' },
            { label: '日期时间', value: 'datetime' },
            { label: '日期区间', value: 'daterange' },
            { label: '日期时间区间', value: 'datetimerange' },
          ],
        },
        { label: '日期格式', key: 'format', eltype: 'input', placeholder: '如 YYYY-MM-DD' },
        placeholderField,
      ]
    case 'file':
      return [
        { label: '拖拽上传', key: 'drag', eltype: 'switch' },
        { label: '说明文字', key: 'explain', eltype: 'input' },
        {
          label: '预览形式',
          key: 'preview_type',
          eltype: 'select',
          list: [
            { label: '文字列表', value: 'text' },
            { label: '图片列表', value: 'picture' },
            { label: '照片墙', value: 'picture-card' },
          ],
        },
        { label: '数量', key: 'limit', eltype: 'input', placeholder: '最多上传个数' },
        { label: '文件类型', key: 'accept', eltype: 'input', placeholder: '如 .jpg,.png' },
      ]
    case 'switch':
      return []
    default:
      return [placeholderField]
  }
}

// 配置表单：公共字段 → 类型 → 类型相关字段
const configItems = computed<FormItemField[]>(() => [
  { label: '名称', key: 'label', eltype: 'input', rules: [required('请输入名称')] },
  { label: '图标', key: 'icon', eltype: 'input', placeholder: '如 name.svg' },
  { label: '宽度', key: 'width', eltype: 'input', placeholder: '如 50%' },
  {
    label: '标签位置',
    key: 'label_pos',
    eltype: 'select',
    list: [
      { label: '左对齐', value: 'left' },
      { label: '右对齐', value: 'right' },
      { label: '顶部', value: 'top' },
    ],
  },
  {
    label: '校验',
    key: 'rules',
    eltype: 'select',
    list: [
      { label: '不限', value: 'none' },
      { label: '必填', value: 'required' },
      { label: '手机号', value: 'phone' },
      { label: '金额大于 0', value: 'price' },
    ],
  },
  {
    label: '禁用',
    key: 'disabled',
    eltype: 'switch',
  },
  {
    label: '类型',
    key: 'eltype',
    eltype: 'select',
    list: [
      { label: '输入框', value: 'input' },
      { label: '下拉', value: 'select' },
      { label: '单选', value: 'radio' },
      { label: '多选', value: 'checkbox' },
      { label: '日期', value: 'date' },
      { label: '开关', value: 'switch' },
      { label: '文件', value: 'file' },
    ],
  },
  ...typeFields(editing.value.eltype ?? 'input', editing.value.datatype ?? 'text'),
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
const isArrayValue = (item?: FormItemField) =>
  item?.eltype === 'checkbox' ||
  (item?.eltype === 'select' && Boolean(item?.multiple)) ||
  (item?.eltype === 'date' && String(item?.datatype ?? '').includes('range'))

// 值类型变了就转换，避免字符串 / 数组混用
const convertValue = (value: any, toArray: boolean) => {
  if (toArray) return Array.isArray(value) ? value : value ? [value] : []
  return Array.isArray(value) ? (value[0] ?? '') : value
}

// 配置表单初始数据（新增时的空值）
const blankEditor = () => ({
  label: '',
  key: '',
  icon: '',
  eltype: 'input',
  datatype: 'text',
  width: '',
  label_pos: 'left',
  line: '',
  maxlength: '',
  min: '',
  max: '',
  step: '',
  placeholder: '',
  format: '',
  multiple: false,
  allowCreate: false,
  list: '',
  rules: 'none',
  disabled: false,
  drag: false,
  explain: '',
  preview_type: 'text',
  limit: '',
  accept: '',
})

const editorIndex = ref(-1) // -1 表示新增，其余为编辑的下标
const editorVisible = ref(false) // false 看表格，true 看表单
const editing = ref<Record<string, any>>(blankEditor())
const editorKey = ref(0)
const mainFormRef = ref<InstanceType<typeof Form>>()
const editorRef = ref<InstanceType<typeof Form>>()

// 切换新增 / 编辑：换数据 + 打开表单
const openEditor = (index: number) => {
  const item = items.value[index]

  editorIndex.value = item ? index : -1
  editing.value = item
    ? {
        label: item.label,
        key: item.key,
        eltype: item.eltype ?? 'input',
        datatype: item.datatype ?? 'text',
        width: item.width ?? '',
        label_pos: item.label_pos ?? 'left',
        icon: item.icon ?? '',
        line: item.line ? String(item.line) : '',
        maxlength: item.maxlength === undefined ? '' : String(item.maxlength),
        min: item.min === undefined ? '' : String(item.min),
        max: item.max === undefined ? '' : String(item.max),
        step: item.step === undefined ? '' : String(item.step),
        placeholder: item.placeholder ?? '',
        format: item.format ?? '',
        multiple: Boolean(item.multiple),
        allowCreate: Boolean(item.allowCreate),
        list: stringifyList(item.list),
        rules: rulesToValue(item.rules),
        disabled: Boolean(item.disabled),
        drag: Boolean(item.drag),
        explain: item.explain ?? '',
        preview_type: item.preview_type ?? 'text',
        limit: item.limit ? String(item.limit) : '',
        accept: item.accept ?? '',
      }
    : blankEditor()
  editorKey.value += 1
  editorVisible.value = true
}

const onOperateClick = ({ label, row }: { label: string; row: FormItemField | any }) => {
  const index = items.value.indexOf(row)

  if (label === '删除') {
    if (index > -1) items.value.splice(index, 1)
    items.value = [...items.value]
    onCancel()
    return
  }

  openEditor(index)
}

const onSave = async () => {
  const e = editing.value
  const datatype = (e.datatype || (e.eltype === 'date' ? 'date' : 'text')) as FormItemField['datatype']
  const nextKey = e.key || e.label

  // 只保留有意义的字段，其余置空
  const next: FormItemField = {
    label: e.label,
    key: e.key || undefined,
    eltype: e.eltype,
    datatype,
    width: e.width || undefined,
    label_pos: e.label_pos || undefined,
    icon: e.icon || undefined,
    line: e.eltype === 'input' && datatype === 'textarea' && e.line ? Number(e.line) : undefined,
    maxlength:
      e.eltype === 'input' && datatype !== 'number' && e.maxlength ? e.maxlength : undefined,
    min: e.eltype === 'input' && datatype === 'number' && e.min ? e.min : undefined,
    max: e.eltype === 'input' && datatype === 'number' && e.max ? e.max : undefined,
    step: e.eltype === 'input' && datatype === 'number' && e.step ? Number(e.step) : undefined,
    placeholder: e.placeholder || undefined,
    format: e.eltype === 'date' ? e.format || undefined : undefined,
    multiple: e.eltype === 'select' ? Boolean(e.multiple) : undefined,
    allowCreate: e.eltype === 'select' ? Boolean(e.allowCreate) : undefined,
    list: parseList(e.list),
    rules: rulesOf(e.rules),
    disabled: Boolean(e.disabled) || undefined,
    drag: e.eltype === 'file' ? Boolean(e.drag) : undefined,
    explain: e.eltype === 'file' ? e.explain || undefined : undefined,
    preview_type: e.eltype === 'file' ? e.preview_type || 'text' : undefined,
    limit: e.eltype === 'file' && e.limit ? Number(e.limit) : undefined,
    accept: e.eltype === 'file' ? e.accept || undefined : undefined,
  }

  if (editorIndex.value === -1) {
    items.value.push(next)
    // key 没填时组件会拿 label 当字段名
    formData[nextKey] = isArrayValue(next) ? [] : ''
    // 保存后继续待在这一项上，再次保存是更新而不是重复新增
    editorIndex.value = items.value.length - 1
  } else {
    const old = items.value[editorIndex.value]
    const oldKey = old.key || old.label
    const toArray = isArrayValue(next)

    items.value[editorIndex.value] = next

    // 单选 <-> 多选（或日期区间）切换时，值要从字符串换成数组、反之亦然
    if (oldKey !== nextKey) {
      formData[nextKey] = convertValue(formData[oldKey], toArray)
      delete formData[oldKey]
    } else if (isArrayValue(old) !== toArray) {
      formData[nextKey] = convertValue(formData[nextKey], toArray)
    }
  }

  items.value = [...items.value]
  editorVisible.value = false
}

// 取消：不保存，直接回到表格
const onCancel = () => {
  editorVisible.value = false
  editorIndex.value = -1
}

const onValidate = async () => {
  const valid = await mainFormRef.value?.validate()
  valid ? ElMessage.success('校验通过') : ElMessage.warning('请检查表单')
}
</script>
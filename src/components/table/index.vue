<template>
  <div class="table-wrap" :style="{height}">
    <el-table
      v-bind="$attrs"
      :data="rows"
      :size="size"
      height="100%"
      border
      :class="['table', { 'table-clickable': ifRadio }]"
      :highlight-current-row="ifRadio"
      :default-sort="defaultSort"
      @sort-change="handleSortChange"
    >
    <el-table-column v-if="ifSelection" type="selection" width="50" align="center" />
    <el-table-column v-if="ifIndex" type="index" label="序号" width="60" align="center" :index="indexMethod" />
    <el-table-column
      v-for="col in columns"
      :key="col.prop"
      :prop="col.prop"
      :label="col.label"
      :width="col.width"
      :align="col.align ?? 'left'"
      :fixed="col.fixed ?? false"
      :sortable="col.sortable ?? false"
      :filters="col.filters"
      :filter-method="col.filterMethod"
      filter-class-name="table-filter"
      :show-overflow-tooltip="!col.ifFile"
    >
      <template v-if="col.ifFile" #default="{ row }">
        <span class="file-link" :title="row[col.prop]" @click="downloadFile">{{ row[col.prop] }}</span>
      </template>
    </el-table-column>

    <!-- 基础列之后：父组件自定义列 -->
    <slot name="custom" />

    <el-table-column
      v-if="operate.length"
      label="操作"
      :width="operateWidth"
      align="center"
      fixed="right"
      class-name="operate-cell"
    >
      <template #default="{ row }">
        <el-button
          v-for="btn in operate"
          :key="btn.label"
          :class="`operate-btn operate-btn--${btn.type}`"
          :type="btn.type"
          :size="size"
          @click="emit('operate-click', { label: btn.label, row })"
        >
          {{ btn.label }}
        </el-button>
      </template>
    </el-table-column>
  </el-table>

    <el-pagination
      v-if="page.show"
      class="table-pagination"
      popper-class="page-size-popper"
      size="small"
      layout="total, sizes, prev, pager, next, jumper"
      :total="page.total"
      :current-page="page.current"
      :page-sizes="page.sizes"
      :page-size="page.pageSize"
      @current-change="page.onPageChange"
      @size-change="page.onSizeChange"
    />
  </div>
</template>

<script setup lang="ts">
import type { Sort } from 'element-plus'
import {
  tableColumns,
  tableData,
  tableOperate,
  type OperateItem,
  type PageConfig,
  type SortChange,
  type TableColumn,
  type TableRow,
} from './mockdata'
import { compareValue, isBlank } from '@/assets/ts/util'

// 父组件的 @sort-change 等事件通过 $attrs 透传到 el-table 上
defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    columns?: TableColumn[]
    data?: TableRow[]
    size?: 'large' | 'default' | 'small'
    height?: string
    emptyPos?: 'first' | 'last' // 空数据放在最前 / 最后，默认 last
    defaultSort?: Sort // 初始排序，参数同 sort-change
    ifIndex?: boolean // 是否显示序号列
    ifSelection?: boolean // 是否多选
    ifRadio?: boolean // 是否单选
    operate?: OperateItem[] // 操作列按钮
    pageConfig?: PageConfig // 分页配置
  }>(),
  {
    columns: () => tableColumns,
    data: () => tableData,
    size: 'default',
    height: '100%',
    emptyPos: 'last',
    defaultSort: () => ({ prop: 'age', order: 'ascending' }),
    ifIndex: false,
    ifSelection: false,
    ifRadio: false,
    operate: () => tableOperate,
  },
)

const emit = defineEmits<{
  (e: 'operate-click', payload: { label: string; row: TableRow }): void
  (e: 'page-change', payload: { current: number; size: number }): void
}>()

// 分页配置：传了哪个字段就用哪个，其余走默认；事件处理也挂在这里
const page = computed(() => {
  const config = { show: true, total: 100, current: 1, pageSize: 20, ...props.pageConfig }

  return {
    ...config,
    sizes: [20, 50, 100, 500],
    onPageChange: (val: number) => emit('page-change', { current: val, size: config.pageSize }),
    onSizeChange: (val: number) => emit('page-change', { current: 1, size: val }),
  }
})

// 序号：分页时累加
const indexMethod = (index: number) => (page.value.current - 1) * page.value.pageSize + index + 1

// 操作列宽度：按按钮文字估算（含内边距、间距、单元格 padding），保证按钮不换行
const operateWidth = computed(() => {
  const total = props.operate.reduce((w, btn) => w + btn.label.length * 14 + 34, 0)
  return total + (props.operate.length - 1) * 6 + 12
})

// 文件下载：暂无文件，先直接返回
const downloadFile = () => {
  return
}

// 当前排序，数据更新后按它重排（不需要响应式）
let sort: SortChange = { ...props.defaultSort }
const rows = ref<TableRow[]>(props.data)

const handleSortChange = ({ prop, order }: SortChange) => {
  sort = { prop, order }

  const col = props.columns.find((item) => item.prop === prop)

  // 取消排序，还原成传入的数据
  if (!col || !order) {
    rows.value = props.data
    return
  }

  const factor = order === 'descending' ? -1 : 1

  rows.value = [...props.data].sort((a, b) => {
    const av = a[col.prop]
    const bv = b[col.prop]

    // 空值固定按 emptyPos 放最前 / 最后，不随升降序翻面
    if (isBlank(av) || isBlank(bv)) {
      if (isBlank(av) && isBlank(bv)) return 0
      return (isBlank(av) ? 1 : -1) * (props.emptyPos === 'last' ? 1 : -1)
    }

    return compareValue(av, bv) * factor
  })
}

// 初始排序 + 数据更新后保持当前排序
onMounted(() => handleSortChange(sort))
watch(
  () => props.data,
  () => {
    rows.value = props.data
    handleSortChange(sort)
  },
)
</script>

<style lang="scss">
@use './style.scss';
</style>

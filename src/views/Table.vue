<template>
  <div class="page-split">
    <div class="page-split-main">
      <Table
        :data="merged.data"
        :span-method="merged.spanMethod"
        :columns="columns"
        :if-index="ifIndex"
        :if-radio="ifRadio"
        :if-selection="ifSelection"
        :page-config="pageConfig"
        :default-sort="{ prop: '', order: 'ascending' }"
        @page-change="onPageChange"
      />
    </div>

    <Panel>
      <div class="panel-item">
        <span>分页</span>
        <el-switch v-model="showPage" />
      </div>
      <div class="panel-item">
        <span>序号</span>
        <el-switch v-model="ifIndex" />
      </div>
      <div class="panel-item">
        <span>单选</span>
        <el-switch v-model="ifRadio" />
      </div>
      <div class="panel-item">
        <span>复选框</span>
        <el-switch v-model="ifSelection" />
      </div>
      <div class="panel-item">
        <span>合并</span>
        <el-switch v-model="ifMerge" />
      </div>

      <el-button type="primary" size="small" @click="onExport">导出 Excel</el-button>
    </Panel>
  </div>
</template>

<script setup lang="ts">
import Table from '@/components/table/index.vue'
import Panel from '@/components/Panel.vue'
import { mergeCell } from '@/components/table/merge'
import { exportTable, type ExportColumn } from '@/components/table/export'
import { tableColumns, tableData } from '@/components/table/mockdata'

const showPage = ref(false)
const ifIndex = ref(false)
const ifRadio = ref(false)
const ifSelection = ref(true)
const ifMerge = ref(false)

// 固定的合并字段
const mergeFields = ['gender', 'age']

const page = ref(1)
const pageSize = ref(20)

// 当前展示的数据（先分页，合并等操作只作用于这部分）
const pageData = computed(() =>
  showPage.value
    ? tableData.slice((page.value - 1) * pageSize.value, page.value * pageSize.value)
    : tableData,
)

// 本页面不做排序：列统一关掉 sortable，避免 Element Plus 自带排序打乱合并分组
const columns = tableColumns.map((col) => ({ ...col, sortable: false as const }))

// 开启合并时，对「当前展示的数据」排序后合并
const merged = computed(() =>
  ifMerge.value
    ? mergeCell(pageData.value, mergeFields)
    : { data: pageData.value, spanMethod: undefined },
)

const pageConfig = computed(() => ({
  show: showPage.value,
  total: tableData.length,
  current: page.value,
  pageSize: pageSize.value,
}))

const onPageChange = ({ current, size }: { current: number; size: number }) => {
  page.value = current
  pageSize.value = size
}

// 导出列：序号（开启时）+ 基础列，操作列不导出
const exportColumns = computed<ExportColumn[]>(() => {
  const cols: ExportColumn[] = []
  const offset = showPage.value ? (page.value - 1) * pageSize.value : 0

  if (ifIndex.value) {
    cols.push({
      prop: 'index',
      label: '序号',
      align: 'center',
      getValue: (_row, index) => String(offset + index + 1),
    })
  }

  return [...cols, ...tableColumns]
})

const onExport = () =>
  exportTable({
    sheets: [{ columns: exportColumns.value, data: merged.value.data }],
  })
</script>

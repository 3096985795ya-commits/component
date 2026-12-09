<template>
  <div class="page-split">
    <div class="page-split-main">
      <Table
        :size="panelData.size"
        :height="panelData.height"
        :data="merged.data"
        :span-method="merged.spanMethod"
        :columns="columns"
        :if-index="panelData.ifIndex"
        :if-radio="panelData.ifRadio"
        :if-selection="panelData.ifSelection"
        :page-config="pageConfig"
        :default-sort="{ prop: '', order: 'ascending' }"
        @page-change="onPageChange"
      />
    </div>

    <Panel>
      <Form
        :item-array="panelItems"
        :data="panelData"
        :operate="[{ label: '导出 Excel', type: 'primary' }]"
        label-width="calc(100% - 100px)"
        form-item-width="100%"
        @operate-click="onPanelOperate"
      />
    </Panel>
  </div>
</template>

<script setup lang="ts">
import Table from "@/components/table/index.vue";
import Form from "@/components/form/index.vue";
import Panel from "@/components/Panel.vue";
import { mergeCell } from "@/components/table/merge";
import { exportTable, type ExportColumn } from "@/components/table/export";
import { tableColumns, tableData, type TableSize } from "@/components/table/mockdata";
import type { FormItem } from "@/components/form/mockdata";

// 面板上的开关项
const panelItems: FormItem[] = [
  { label: "尺寸", key: "size", eltype: "select", list: [
    { label: "默认", value: "default" },
    { label: "放大", value: "large" },
    { label: "缩小", value: "small" }
  ]},
  { label: "高度", key: "height", eltype: "input", placeholder: "如100%"},
  { label: "分页", key: "showPage", eltype: "switch" },
  { label: "序号", key: "ifIndex", eltype: "switch" },
  { label: "单选（可点击行）", key: "ifRadio", eltype: "switch" },
  { label: "复选框", key: "ifSelection", eltype: "switch" },
  { label: "合并", key: "ifMerge", eltype: "switch" },
];

const panelData = reactive({
  size: "default" as TableSize,
  height: '100%',
  showPage: false,
  ifIndex: false,
  ifRadio: false,
  ifSelection: false,
  ifMerge: false,
});

const page = ref(1);
const pageSize = ref(20);

// 当前展示的数据（先分页，合并等操作只作用于这部分）
const pageData = computed(() =>
  panelData.showPage
    ? tableData.slice(
        (page.value - 1) * pageSize.value,
        page.value * pageSize.value,
      )
    : tableData,
);

// 本页面不做排序：列统一关掉 sortable，避免 Element Plus 自带排序打乱合并分组
const columns = tableColumns.map((col) => ({
  ...col,
  sortable: false as const,
}));

// 开启合并时，对「当前展示的数据」排序后合并
const merged = computed(() =>
  panelData.ifMerge
    ? mergeCell(pageData.value, ["gender", "age"])
    : { data: pageData.value, spanMethod: undefined },
);

const pageConfig = computed(() => ({
  show: panelData.showPage,
  total: tableData.length,
  current: page.value,
  pageSize: pageSize.value,
}));

const onPageChange = ({ current, size }: { current: number; size: number }) => {
  page.value = current;
  pageSize.value = size;
};

// 导出列：序号（开启时）+ 基础列，操作列不导出
const exportColumns = computed<ExportColumn[]>(() => {
  const cols: ExportColumn[] = [];
  const offset = panelData.showPage ? (page.value - 1) * pageSize.value : 0;

  if (panelData.ifIndex) {
    cols.push({
      prop: "index",
      label: "序号",
      align: "center",
      getValue: (_row, index) => String(offset + index + 1),
    });
  }

  return [...cols, ...tableColumns];
});

// 面板底部按钮
const onPanelOperate = ({ label }: { label: string }) => {
  if (label === "导出 Excel") {
    exportTable({
      sheets: [{ columns: exportColumns.value, data: merged.value.data }],
    });
  }
};
</script>

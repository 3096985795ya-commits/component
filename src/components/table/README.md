# Table 表格组件

基于 `el-table` 二次封装：列配置化、空值排序位置可控、支持自定义排序方法。

## Props

- `data` 接收表格数据
- `columns` 是常规列

| 参数 | 含义 | 必传 | 类型 | 默认值 |
| --- | --- | --- | --- | --- |
| `emptyPos` | 排序时空数据放在最前面还是后面 | 否 | `'first' \| 'last'` | `'last'` |
| `defaultSort` | 初始排序 | 否 | `{ prop: string; order: 'ascending' \| 'descending' }` | `{ prop: '', order: 'ascending' }` |
| `ifIndex` | 是否显示序号列 | 否 | `boolean` | `false` |
| `ifSelection` | 是否多选，选中的行通过 `@selection-change` 传给父组件 | 否 | `boolean` | `false` |
| `ifRadio` | 是否单选：点击表格行选中当前行 | 否 | `boolean` | `false` |
| `operate` | 操作列按钮，`{ label, type }` 数组，点击时抛 `@operate-click`（载荷 `{ label, row }`） | 否 | `OperateItem[]` | `tableOperate`（编辑 / 删除） |
| `pageConfig` | 分页配置，翻页时抛 `@page-change`（载荷 `{ current, size }`） | 否 | `PageConfig` | `{ show: true, total: 0, current: 1, pageSize: 20 }` |

## Columns（列配置项）

| 字段 | 含义 | 必传 | 类型 | 默认值 |
| --- | --- | --- | --- | --- |
| `prop` | 字段名，对应 `data` 里的字段 | 是 | `string` | — |
| `label` | 表头文字 | 是 | `string` | — |
| `width` | 列宽 | 否 | `number \| string` | — |
| `align` | 对齐方式 | 否 | `'left' \| 'center' \| 'right'` | `'left'` |
| `fixed` | 固定列 | 否 | `boolean \| 'left' \| 'right'` | `false` |
| `sortable` | 是否可排序 | 否 | `false \| 'custom'` | `false` |
| `ifFile` | 是否为文件列：文字加下划线，点击下载 | 否 | `boolean` | `false` |
| `filters` | 筛选选项 | 否 | `Array<{ text: string; value: any }>` | — |
| `filterMethod` | 筛选逻辑 | 否 | `(value: any, row: TableRow, column: any) => boolean` | — |

## 注意

有的功能是不能同时存在的，会互相影响，比如**列排序**和**表格列合并**，因为列合并也需要排序，两个功能可能排序效果不一样。

// 表格：类型 + 假数据

export type TableRow = Record<string, any>
export type SortOrder = 'ascending' | 'descending' | null

// 表格尺寸
export type TableSize = 'large' | 'default' | 'small'

// 列对齐 / 固定
// （用到的列都从这里取，避免多处各写一遍联合类型）
export type TableAlign = 'left' | 'center' | 'right'
export type TableFixed = boolean | 'left' | 'right'

// 操作列按钮类型
export type OperateType = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'default'

// 排序事件载荷
export interface SortChange {
  prop: string | null
  order: SortOrder
}

// 操作列按钮
export interface OperateItem {
  label: string
  type: OperateType
}

// 分页配置
export interface PageConfig {
  show?: boolean // 是否显示分页，默认 false
  total?: number // 总条数
  current?: number // 当前页，默认 1
  pageSize?: number // 每页条数，默认 20
}

export interface TableColumn {
  prop: string
  label: string
  width?: number | string
  align?: TableAlign
  fixed?: TableFixed
  sortable?: false | 'custom' // 默认 false；'custom' 表示可排序（排序由组件处理）
  ifFile?: boolean // 是否为文件列：文字加下划线，可点击下载，默认 false
  filters?: Array<{ text: string; value: any }>
  filterMethod?: (value: any, row: TableRow, column: any) => boolean
}

const names = ['张伟', '王芳', '李娜', '刘洋', '陈静', '杨磊', '赵敏', '周涛', '吴超', '徐婷']

// 列配置
export const tableColumns: TableColumn[] = [
  { prop: 'name', label: '姓名' },
  {
    prop: 'gender',
    label: '性别',
    filters: [
      { text: '男', value: '男' },
      { text: '女', value: '女' },
    ],
    filterMethod: (value: string, row: TableRow) => row.gender === value,
  },
  { prop: 'age', label: '年龄', sortable: 'custom' },
  { prop: 'height', label: '身高' },
  { prop: 'file', label: '附件', ifFile: true },
]

// 操作列
export const tableOperate: OperateItem[] = [
  { label: '详情', type: 'primary' },
  { label: '编辑', type: 'success' },
  { label: '删除', type: 'danger' },
]

// 数据：100 条，年龄 23-27 随机，最后 5 条没有年龄
export const tableData = Array.from({ length: 100 }, (_, i) => {
  // 同名的一段连在一起，后缀 1、2、3 … 顺序递增
  const name = `${names[Math.floor(i / names.length) % names.length]}${(i % names.length) + 1}`

  return {
    name,
    gender: i % 2 === 0 ? '男' : '女',
    ...(i < 95 ? { age: 23 + Math.floor(Math.random() * 5) } : {}),
    height: 158 + (i % 25),
    file: `${name}-员工档案.txt`,
  }
})

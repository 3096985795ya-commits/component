// 合并单元格：先排序（空值排最后），再合并相邻值相同的行

import { compareValue, isBlank } from '@/assets/ts/util'
import type { TableRow } from './mockdata'

/**
 * 合并单元格
 * @param data 原始数据
 * @param fields 需要合并的字段，如 ['gender', 'age']（按顺序排序，逐列合并）
 * @returns 排好序的 data 与 el-table 的 span-method
 */
export const mergeCell = (data: TableRow[], fields: string[]) => {
  // 先排序：按字段顺序依次比较，空值在最后
  const rows = [...data].sort((a, b) => {
    for (const prop of fields) {
      const order = compareValue(a[prop], b[prop])
      if (order) return order
    }
    return 0
  })

  const spanMap: Record<string, number[]> = {}

  fields.forEach((prop, fieldIndex) => {
    // 前置字段（含自己）全部相同才算同一组，避免跨组合并；空值不参与合并
    const groupFields = fields.slice(0, fieldIndex + 1)
    const spans = new Array<number>(rows.length).fill(1)
    let start = 0

    for (let i = 1; i <= rows.length; i++) {
      const same =
        i < rows.length &&
        groupFields.every(
          (field) =>
            !isBlank(rows[start][field]) &&
            !isBlank(rows[i][field]) &&
            compareValue(rows[start][field], rows[i][field]) === 0,
        )

      if (same) continue

      spans[start] = i - start
      for (let j = start + 1; j < i; j++) spans[j] = 0
      start = i
    }

    spanMap[prop] = spans
  })

  // el-table 的合并方法：合并列返回 [合并行数, 1]，其余列正常显示
  const spanMethod = ({ rowIndex, column }: { rowIndex: number; column: { property?: string } }) => {
    const spans = column.property ? spanMap[column.property] : undefined

    return spans ? [spans[rowIndex] ?? 1, 1] : [1, 1]
  }

  return { data: rows, spanMethod }
}

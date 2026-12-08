// 导出 Excel：列与网页展示保持一致，可自由选择导出哪些列，支持多个工作表

import moment from 'moment'
import { WorkBook, WorkSheet } from 'sheetex'
import type { Styles } from 'sheetex'
import type { TableColumn, TableRow } from './mockdata'

// 单个工作表配置
export interface SheetOptions {
  columns: ExportColumn[] // 表格的列配置（可含自定义取值）
  data: TableRow[] // 要导出的数据
  include?: string[] // 只导出这些列（prop）
  exclude?: string[] // 排除这些列（prop）
  sheetName?: string // 不传默认 Sheet1、Sheet2 …
}

// 导出配置
export interface ExportOptions {
  fileName?: string // 不传默认 工作表_yyyyMMdd.xlsx
  sheets: SheetOptions[]
}

// 导出列：默认取 row[prop]，自定义列可传 getValue
export interface ExportColumn extends TableColumn {
  getValue?: (row: TableRow, index: number) => string
}

// 单元格文本
const toText = (value: unknown) => (value === null || value === undefined ? '' : String(value))

// 字符宽度：中文算 2，用于估算列宽
const textWidth = (text: string) =>
  [...text].reduce((width, char) => width + (char.charCodeAt(0) > 255 ? 2 : 1), 0)

// 与页面一致的样式：表头加粗、居中；表体左对齐；数字列右对齐；灰紫细边框（字体统一黑色）
const styles: Styles = (() => {
  const border = { style: 'thin' as const, color: 'D7D1DC' }
  const font = { name: '微软雅黑', sz: 10, color: '000000' }

  return {
    default: {
      font,
      alignment: { horizontal: 'left', vertical: 'center' },
      border,
    },
    center: {
      font,
      alignment: { horizontal: 'center', vertical: 'center' },
      border,
    },
    right: {
      font,
      alignment: { horizontal: 'right', vertical: 'center' },
      border,
    },
    header: {
      font: { ...font, b: true },
      alignment: { horizontal: 'center', vertical: 'center' },
      border,
    },
  }
})()

/**
 * 导出 Excel（支持多个工作表）
 * @example
 * exportTable({
 *   fileName: '用户信息_20260101.xlsx',
 *   sheets: [
 *     { sheetName: '男', columns, data: maleRows },
 *     { columns, data: femaleRows }, // 不传 name 默认 Sheet2
 *   ],
 * })
 */
export const exportTable = async ({ fileName, sheets }: ExportOptions) => {
  const workSheets: WorkSheet[] = []

  sheets.forEach(({ columns, data, include, exclude, sheetName }, index) => {
    const cols = columns.filter(
      (col) => (!include || include.includes(col.prop)) && !exclude?.includes(col.prop),
    )

    if (!cols.length) return

    const header = cols.map((col) => ({ value: col.label, style: 'header' }))

    // 单元格取文本：自定义列用 getValue，其余取 row[prop]
    const cellText = (col: ExportColumn, row: TableRow, rowIndex: number) =>
      toText(col.getValue ? col.getValue(row, rowIndex) : row[col.prop])

    // 数字 / 金额列右对齐（整列非空值全是数字）
    const isNumberColumn = (col: ExportColumn) =>
      data.every((row, rowIndex) => {
        const text = cellText(col, row, rowIndex)
        return text === '' || !Number.isNaN(Number(text))
      })

    const rows = data.map((row, rowIndex) =>
      cols.map((col) => {
        const style = col.align === 'center' ? 'center' : isNumberColumn(col) ? 'right' : 'default'

        return { value: cellText(col, row, rowIndex), style }
      }),
    )

    const colWidths = cols.map((col, colIndex) => {
      const contentWidth = Math.max(
        textWidth(col.label ?? ''),
        ...data.map((row, rowIndex) => textWidth(cellText(col, row, rowIndex))),
      )

      return { min: colIndex + 1, max: colIndex + 1, size: Math.min(40, Math.max(10, contentWidth + 4)) }
    })

    workSheets.push(
      new WorkSheet(sheetName ?? `Sheet${index + 1}`, [{ origin: 'A1', data: [header, ...rows] }], styles, {
        colWidths,
        rowHeights: [{ min: 1, max: 1, size: 24 }],
      }),
    )
  })

  if (!workSheets.length) return

  await new WorkBook(workSheets).saveAs(fileName ?? `工作表_${moment().format('YYYYMMDD')}.xlsx`)
}

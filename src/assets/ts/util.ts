// 通用工具方法

// 判空：null / undefined / 空字符串
export const isBlank = (val: unknown) => val === null || val === undefined || val === ''

// 值比较：空值排最后，数字比大小，其余按中文排序
export const compareValue = (a: unknown, b: unknown) => {
  const aBlank = isBlank(a)
  const bBlank = isBlank(b)

  if (aBlank || bBlank) return aBlank && bBlank ? 0 : aBlank ? 1 : -1

  if (typeof a === 'number' && typeof b === 'number') return a - b

  return String(a).localeCompare(String(b), 'zh-CN')
}

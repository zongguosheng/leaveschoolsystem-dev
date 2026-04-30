// backend/src/utils/format.ts

/**
 * 将日期值格式化为 YYYY-MM-DD HH:mm:ss
 * 兼容 Date 对象、ISO 字符串、MySQL DATETIME 字符串
 */
export function formatDateTime(value: Date | string | null | undefined): string {
  if (!value) return ''

  const d = value instanceof Date ? value : new Date(value)
  if (isNaN(d.getTime())) return ''

  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

/**
 * 将日期值格式化为 YYYY-MM-DD
 */
export function formatDate(value: Date | string | null | undefined): string {
  if (!value) return ''

  const d = value instanceof Date ? value : new Date(value)
  if (isNaN(d.getTime())) return ''

  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

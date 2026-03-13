/**
 * 通用时间格式化函数
 * @param {String|Date} time - 待格式化的时间（ISO字符串/Date对象）
 * @param {String} format - 格式化模板（默认：YYYY-MM-DD HH:mm:ss）
 * @returns {String} 格式化后的时间字符串（空值返回'-'）
 */
export const formatTime = (time, format = 'YYYY-MM-DD HH:mm:ss') => {
  // 空值处理：传入null/undefined/空字符串时返回'-'
  if (!time) return '-'

  // 转换为Date对象（兼容ISO字符串/时间戳/Date对象）
  let date
  if (time instanceof Date) {
    date = time
  } else {
    date = new Date(time)
    // 无效时间处理：解析失败返回'-'
    if (isNaN(date.getTime())) return '-'
  }

  // 提取时间字段（补零）
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')

  // 替换模板（支持自定义格式，如只显示日期：YYYY-MM-DD）
  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds)
}

/**
 * 简化版：只格式化日期（YYYY-MM-DD）
 * @param {String|Date} time - 待格式化时间
 * @returns {String} 格式化后的日期
 */
export const formatDate = (time) => {
  return formatTime(time, 'YYYY-MM-DD')
}

/**
 * 简化版：只格式化时分秒（HH:mm:ss）
 * @param {String|Date} time - 待格式化时间
 * @returns {String} 格式化后的时分秒
 */
export const formatHourMinuteSecond = (time) => {
  return formatTime(time, 'HH:mm:ss')
}
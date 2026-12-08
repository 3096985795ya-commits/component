import type { FormItemRule } from 'element-plus'

// 必填项（带自定义提示）
export const required = (message = '此项为必填项'): FormItemRule => ({
  required: true,
  message,
  trigger: 'blur',
})

// 手机号
export const phone: FormItemRule = {
  pattern: /^1[3-9]\d{9}$/,
  message: '请输入正确的手机号码',
  trigger: 'blur',
}

// 价格 / 金额（大于 0 的数字）
export const price: FormItemRule = {
  type: 'number',
  min: 0.01,
  message: '价格必须大于 0',
  trigger: 'change',
}

// 长度限制
export const length = (min: number, max: number): FormItemRule => ({
  min,
  max,
  message: `长度必须在 ${min} 到 ${max} 个字符之间`,
  trigger: 'blur',
})

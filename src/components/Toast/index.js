import { reactive } from 'vue'

// 全局唯一的 toast 状态：所有调用方共享同一个 items 数组
export const toastState = reactive({ items: [] })

let seed = 0

const DEFAULT_DURATION = {
  info: 3000,
  success: 3000,
  warning: 3500,
  error: 4500,
}

function push(message, type = 'info', duration) {
  const id = ++seed
  toastState.items.push({ id, message: String(message ?? ''), type })
  const ms = duration !== undefined ? duration : DEFAULT_DURATION[type] ?? 3000
  if (ms > 0) {
    setTimeout(() => remove(id), ms)
  }
  return id
}

function remove(id) {
  const idx = toastState.items.findIndex(t => t.id === id)
  if (idx >= 0) toastState.items.splice(idx, 1)
}

function clear() {
  toastState.items.splice(0, toastState.items.length)
}

// 命令式 API：在任意 JS 文件中 import { toast } from '.../components/Toast'
// 使用示例：toast.error('保存失败') / toast.success('已保存') / toast.warning('请检查输入')
export const toast = {
  info: (msg, duration) => push(msg, 'info', duration),
  success: (msg, duration) => push(msg, 'success', duration),
  warning: (msg, duration) => push(msg, 'warning', duration),
  error: (msg, duration) => push(msg, 'error', duration),
  remove,
  clear,
}

export default toast

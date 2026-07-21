<template>
  <Teleport to="body">
    <TransitionGroup name="toast" tag="div" class="toast-container">
      <div
        v-for="item in toastState.items"
        :key="item.id"
        :class="['toast-item', `toast-${item.type}`]"
        @click="handleRemove(item.id)"
      >
        <span class="toast-icon">{{ icons[item.type] || 'i' }}</span>
        <span class="toast-message">{{ item.message }}</span>
      </div>
    </TransitionGroup>
  </Teleport>
</template>

<script>
import { toastState, toast } from './index'

export default {
  name: 'ToastContainer',
  data() {
    return {
      toastState,
      icons: {
        success: '\u2713',
        error: '\u2715',
        warning: '!',
        info: 'i',
      },
    }
  },
  methods: {
    handleRemove(id) {
      toast.remove(id)
    },
  },
}
</script>

<style scoped>
.toast-container {
  position: fixed;
  top: 24px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 9999;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  pointer-events: none;
}

.toast-item {
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 240px;
  max-width: 420px;
  padding: 10px 16px;
  border-radius: 6px;
  background: #fff;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
  font-size: 14px;
  color: #333;
  cursor: pointer;
  border-left: 4px solid #1890ff;
}

.toast-icon {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #fff;
  flex-shrink: 0;
  font-weight: bold;
  font-style: normal;
  line-height: 1;
}

.toast-message {
  flex: 1;
  line-height: 1.5;
  word-break: break-word;
}

/* 类型配色：与现有页面色系保持一致 */
.toast-success { border-left-color: #52c41a; }
.toast-success .toast-icon { background: #52c41a; }

.toast-error { border-left-color: #ff4d4f; }
.toast-error .toast-icon { background: #ff4d4f; }

.toast-warning { border-left-color: #faad14; }
.toast-warning .toast-icon { background: #faad14; }

.toast-info { border-left-color: #1890ff; }
.toast-info .toast-icon { background: #1890ff; }

/* TransitionGroup 进入/离开动画 */
.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-12px);
}
</style>

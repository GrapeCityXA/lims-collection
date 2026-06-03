<template>
  <Transition name="popup-fade">
    <div v-if="visible" class="popup-overlay" @mousedown.self="$emit('close')">
      <div class="popup" :style="{ top: position.y + 'px', left: position.x + 'px' }">
        <!-- Header -->
        <div class="popup-header">
          <span class="popup-title">修改</span>
          <button class="close-btn" @click="$emit('close')">&times;</button>
        </div>

        <!-- Body -->
        <div class="popup-body">
          <!-- 单元格位置 -->
          <div class="form-row">
            <label>单元格位置：</label>
            <div class="input-wrap">
              <input v-model="form.cellPosition" class="formula-input" />
              <span class="input-icon" title="选取单元格">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <rect x="1" y="1" width="14" height="14" rx="2" stroke="#1890ff" stroke-width="1.2"/>
                  <line x1="1" y1="5.5" x2="15" y2="5.5" stroke="#1890ff" stroke-width="1"/>
                  <line x1="5.5" y1="1" x2="5.5" y2="15" stroke="#1890ff" stroke-width="1"/>
                </svg>
              </span>
            </div>
          </div>

          <!-- 规则名称 -->
          <div class="form-row">
            <label>规则名称：</label>
            <input v-model="form.ruleName" class="text-input" />
          </div>

          <!-- 分割线 -->
          <div class="section-divider"></div>

          <!-- 标准规范 -->
          <div class="section">
            <div class="section-header">标准规范</div>
            <div class="values-list">
              <div v-for="(item, index) in form.values" :key="index" class="value-row">
                <span class="value-label">值({{ valueLabel(index) }})：</span>
                <div class="input-wrap">
                  <input v-model="form.values[index]" class="formula-input" />
                  <span class="input-icon" title="选取单元格">
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                      <rect x="1" y="1" width="14" height="14" rx="2" stroke="#1890ff" stroke-width="1.2"/>
                      <line x1="1" y1="5.5" x2="15" y2="5.5" stroke="#1890ff" stroke-width="1"/>
                      <line x1="5.5" y1="1" x2="5.5" y2="15" stroke="#1890ff" stroke-width="1"/>
                    </svg>
                  </span>
                </div>
              </div>
            </div>
            <div class="value-actions">
              <button class="link-btn" @click="addValue">
                <span class="plus-icon">+</span> 添加值
              </button>
              <button v-if="form.values.length > 1" class="link-btn link-btn-danger" @click="removeValue">
                <span class="plus-icon">−</span> 删除值
              </button>
            </div>
          </div>

          <!-- 分割线 -->
          <div class="section-divider"></div>

          <!-- 条件设置 -->
          <div class="section">
            <div class="section-header">
              <span>条件设置</span>
              <span class="help-icon" title="帮助">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="7" stroke="#bbb" stroke-width="1.2"/>
                  <text x="8" y="12" text-anchor="middle" fill="#bbb" font-size="11" font-weight="bold">?</text>
                </svg>
              </span>
            </div>
            <div class="conditions-list">
              <div v-for="(cond, index) in form.conditions" :key="index" class="condition-row">
                <span class="condition-index">{{ index + 1 }}.</span>
                <input v-model="form.conditions[index]" class="condition-input" />
                <button class="delete-btn" @click="removeCondition(index)" title="删除条件">
                  <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
                    <path d="M6 6l8 8M14 6l-8 8" stroke="#ccc" stroke-width="1.6" stroke-linecap="round"/>
                  </svg>
                </button>
              </div>
            </div>
            <button class="link-btn" @click="addCondition">
              <span class="plus-icon">+</span> 添加条件
            </button>
            <div class="form-row" style="margin-top: 8px;">
              <label>公式：</label>
              <input v-model="form.formula" class="text-input" placeholder="例: 1 || (2 && 3)" />
            </div>
          </div>

          <!-- 分割线 -->
          <div class="section-divider"></div>

          <!-- 提示信息 -->
          <div class="form-row">
            <label>提示信息：</label>
            <input v-model="form.message" class="text-input" />
          </div>
        </div>

        <!-- Footer -->
        <div class="popup-footer">
          <button class="btn btn-cancel" @click="$emit('close')">
            <span class="cancel-x">&times;</span> 取消
          </button>
          <button class="btn btn-confirm" @click="handleConfirm">确定</button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script>
export default {
  name: 'ValidationPopup',
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['close', 'confirm'],
  data() {
    return {
      position: { x: 0, y: 0 },
      form: {
        cellPosition: '=筛分（水洗法）!BN10',
        ruleName: '超差提醒1',
        values: [
          '=筛分（水洗法）!BH9',
          '=筛分（水洗法）!BH10',
          '=筛分（水洗法）!BH11',
        ],
        conditions: [
          'b-a>11',
          'abs(a-b)*0.5>3',
          'c+b>=25',
        ],
        formula: '1 || (2 && 3)',
        message: 'xxxx已经超过了0.002',
      },
    }
  },
  watch: {
    visible(val) {
      if (val) {
        this.centerPopup()
      }
    },
  },
  methods: {
    centerPopup() {
      const popupWidth = 420
      const popupHeight = 520
      this.position = {
        x: Math.max(20, (window.innerWidth - popupWidth) / 2),
        y: Math.max(20, (window.innerHeight - popupHeight) / 2),
      }
    },
    valueLabel(index) {
      return String.fromCharCode(97 + index) // a, b, c, d, ...
    },
    addValue() {
      const nextLabel = this.valueLabel(this.form.values.length)
      this.form.values.push(`值(${nextLabel})`)
    },
    removeValue() {
      if (this.form.values.length > 1) {
        this.form.values.pop()
      }
    },
    addCondition() {
      this.form.conditions.push('')
    },
    removeCondition(index) {
      this.form.conditions.splice(index, 1)
    },
    handleConfirm() {
      this.$emit('confirm', { ...this.form })
      this.$emit('close')
    },
  },
}
</script>

<style scoped>
.popup-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2000;
}

.popup {
  position: absolute;
  width: 420px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 6px 30px rgba(0, 0, 0, 0.15), 0 1px 4px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* Header */
.popup-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 20px;
  border-bottom: 1px solid #eef0f5;
}

.popup-title {
  font-size: 15px;
  font-weight: 600;
  color: #1a1a2e;
}

.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  color: #999;
  cursor: pointer;
  padding: 0 4px;
  line-height: 1;
  transition: color 0.2s;
}

.close-btn:hover {
  color: #ff4d4f;
}

/* Body */
.popup-body {
  padding: 16px 20px;
  flex: 1;
  overflow-y: auto;
  max-height: 60vh;
}

.form-row {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.form-row > label {
  flex-shrink: 0;
  width: 80px;
  font-size: 13px;
  color: #555;
}

.text-input {
  flex: 1;
  height: 32px;
  padding: 0 10px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 13px;
  color: #333;
  outline: none;
  transition: border-color 0.2s;
}

.text-input:focus {
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.12);
}

/* Formula input with icon */
.input-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  overflow: hidden;
  transition: border-color 0.2s;
}

.input-wrap:focus-within {
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.12);
}

.formula-input {
  flex: 1;
  height: 32px;
  padding: 0 10px;
  border: none;
  font-size: 13px;
  color: #1890ff;
  outline: none;
  background: transparent;
}

.input-icon {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  cursor: pointer;
  background: #f8f9fb;
  border-left: 1px solid #d9d9d9;
  transition: background 0.2s;
}

.input-icon:hover {
  background: #e8f4ff;
}

/* Section divider */
.section-divider {
  height: 1px;
  background: #eef0f5;
  margin: 14px 0;
}

/* Section */
.section {
  margin-bottom: 4px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 10px;
}

.help-icon {
  cursor: pointer;
  display: flex;
  align-items: center;
  transition: opacity 0.2s;
}

.help-icon:hover svg text,
.help-icon:hover svg circle {
  stroke: #1890ff;
  fill: #1890ff;
}

.help-icon:hover svg circle {
  fill: none;
}

/* Values list */
.values-list {
  margin-bottom: 8px;
}

.value-row {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.value-label {
  flex-shrink: 0;
  width: 56px;
  font-size: 13px;
  color: #555;
}

.value-actions {
  display: flex;
  gap: 16px;
}

/* Conditions */
.conditions-list {
  margin-bottom: 8px;
}

.condition-row {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  gap: 6px;
}

.condition-index {
  flex-shrink: 0;
  width: 20px;
  font-size: 13px;
  color: #555;
  text-align: right;
}

.condition-input {
  flex: 1;
  height: 32px;
  padding: 0 10px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 13px;
  color: #333;
  outline: none;
  transition: border-color 0.2s;
}

.condition-input:focus {
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.12);
}

.delete-btn {
  flex-shrink: 0;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background 0.2s;
}

.delete-btn:hover {
  background: #fff1f0;
}

.delete-btn:hover svg path {
  stroke: #ff4d4f;
}

/* Link button */
.link-btn {
  background: none;
  border: none;
  color: #1890ff;
  font-size: 13px;
  cursor: pointer;
  padding: 4px 0;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  transition: color 0.2s;
}

.link-btn:hover {
  color: #40a9ff;
}

.link-btn-danger {
  color: #ff4d4f;
}

.link-btn-danger:hover {
  color: #ff7875;
}

.plus-icon {
  font-size: 15px;
  font-weight: bold;
  line-height: 1;
}

/* Footer */
.popup-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 12px 20px;
  border-top: 1px solid #eef0f5;
}

.btn {
  height: 32px;
  padding: 0 18px;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: all 0.2s;
}

.btn-cancel {
  background: #fff;
  border: 1px solid #d9d9d9;
  color: #555;
}

.btn-cancel:hover {
  border-color: #1890ff;
  color: #1890ff;
}

.cancel-x {
  font-size: 15px;
  line-height: 1;
}

.btn-confirm {
  background: #1890ff;
  border: 1px solid #1890ff;
  color: #fff;
}

.btn-confirm:hover {
  background: #40a9ff;
  border-color: #40a9ff;
}

/* Transition */
.popup-fade-enter-active,
.popup-fade-leave-active {
  transition: opacity 0.2s ease;
}

.popup-fade-enter-active .popup,
.popup-fade-leave-active .popup {
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.popup-fade-enter-from,
.popup-fade-leave-to {
  opacity: 0;
}

.popup-fade-enter-from .popup {
  transform: scale(0.95) translateY(-10px);
}

.popup-fade-leave-to .popup {
  transform: scale(0.95) translateY(-10px);
}
</style>

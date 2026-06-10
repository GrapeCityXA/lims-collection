<template>
  <Transition name="popup-fade">
    <div v-if="visible" class="popup-overlay">
      <div class="popup" :style="{ top: position.y + 'px', left: position.x + 'px' }" @mousedown="handlePopupMouseDown">
        <!-- Header -->
        <div class="popup-header" @mousedown="startDrag">
          <span class="popup-title">修改</span>
          <button class="close-btn" @click="$emit('close')">&times;</button>
        </div>

        <!-- Body -->
        <div class="popup-body">
          <!-- 单元格位置 -->
          <div class="form-row">
            <label>单元格位置：</label>
            <div class="input-wrap">
              <div ref="cellPositionHost" class="formula-host"></div>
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
                  <div :ref="el => setValueHost(el, index)" class="formula-host"></div>
                </div>
                <button v-if="form.values.length > 1" class="delete-btn" @click="removeValue(index)" title="删除值">
                  <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
                    <path d="M6 6l8 8M14 6l-8 8" stroke="#ccc" stroke-width="1.6" stroke-linecap="round" />
                  </svg>
                </button>
              </div>
            </div>
            <div class="value-actions">
              <button class="link-btn" @click="addValue">
                <span class="plus-icon">+</span> 添加值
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
                  <circle cx="8" cy="8" r="7" stroke="#bbb" stroke-width="1.2" />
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
                    <path d="M6 6l8 8M14 6l-8 8" stroke="#ccc" stroke-width="1.6" stroke-linecap="round" />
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
import "@grapecity-software/spread-sheets/styles/gc.spread.sheets.excel2013white.css";
import * as GC from "@grapecity-software/spread-sheets";
import { markRaw } from "vue";
export default {
  name: 'ValidationPopup',
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    spread: {
      type: Object,
      default: null,
    },
    initialData: {
      type: Object,
      default: null,
    },
  },
  emits: ['close', 'confirm'],
  data() {
    return {
      position: { x: 0, y: 0 },
      form: {
        cellPosition: '',
        ruleName: '',
        values: [''],
        conditions: [''],
        formula: '',
        message: '',
      },
      // FormulaTextBox instances
      cellPositionFbx: null,
      valueFbxList: [],
      valueHostEls: {},
      activeFbx: null,
      // Drag state
      dragging: false,
      dragOffset: { x: 0, y: 0 },
    }
  },
  watch: {
    visible(val) {
      if (val) {
        // Apply initialData if provided
        if (this.initialData) {
          this.form = {
            cellPosition: this.initialData.cellPosition || '',
            ruleName: this.initialData.ruleName || '',
            values: this.initialData.values && this.initialData.values.length > 0
              ? [...this.initialData.values] : [''],
            conditions: this.initialData.conditions && this.initialData.conditions.length > 0
              ? [...this.initialData.conditions] : [''],
            formula: this.initialData.formula || '',
            message: this.initialData.message || '',
          }
        } else {
          this.form = {
            cellPosition: '',
            ruleName: '',
            values: [''],
            conditions: [''],
            formula: '',
            message: '',
          }
        }
        this.centerPopup()
        this.$nextTick(() => {
          this.initFormulaTextBoxes()
        })
      } else {
        this.destroyFormulaTextBoxes()
      }
    },
  },
  beforeUnmount() {
    this.destroyFormulaTextBoxes()
    this.stopDrag()
  },
  methods: {
    startDrag(e) {
      // Don't drag if clicking the close button
      if (e.target.closest('.close-btn')) return
      this.dragging = true
      this.dragOffset = {
        x: e.clientX - this.position.x,
        y: e.clientY - this.position.y,
      }
      document.addEventListener('mousemove', this.onDrag)
      document.addEventListener('mouseup', this.stopDrag)
    },
    onDrag(e) {
      if (!this.dragging) return
      this.position = {
        x: e.clientX - this.dragOffset.x,
        y: e.clientY - this.dragOffset.y,
      }
    },
    stopDrag() {
      this.dragging = false
      document.removeEventListener('mousemove', this.onDrag)
      document.removeEventListener('mouseup', this.stopDrag)
    },
    setValueHost(el, index) {
      if (el) {
        this.valueHostEls[index] = el
      }
    },
    handlePopupMouseDown(e) {
      const host = e.target.closest('.formula-host')
      if (host && host._fbx) {
        e.preventDefault() // prevent browser from placing cursor at click point
        if (this.activeFbx && this.activeFbx !== host._fbx) {
          this.activeFbx.endSelectMode()
        }
        // focus and move cursor to end BEFORE startSelectMode reads the position
        const editable = host.querySelector('[contenteditable="true"]') || host
        if (editable.contentEditable === 'true') {
          editable.focus()
          const range = document.createRange()
          const sel = window.getSelection()
          range.selectNodeContents(editable)
          range.collapse(false)
          sel.removeAllRanges()
          sel.addRange(range)
        }
        host._fbx.startSelectMode()
        this.activeFbx = host._fbx
      } else {
        if (this.activeFbx) {
          this.activeFbx.endSelectMode()
          this.activeFbx = null
        }
      }
    },
    createFbx(host, text) {
      host.innerHTML = ''
      const fbx = markRaw(new GC.Spread.Sheets.FormulaTextBox.FormulaTextBox(host, { rangeSelectMode: true }))
      fbx.workbook(this.spread)
      if (text) fbx.text(text)
      host._fbx = fbx
      return fbx
    },
    initFormulaTextBoxes() {
      if (!this.spread) return
      // 单元格位置
      const cellHost = this.$refs.cellPositionHost
      if (cellHost && !this.cellPositionFbx) {
        this.cellPositionFbx = this.createFbx(cellHost, this.form.cellPosition)
      }

      // 标准规范值
      this.destroyValueFbxList()
      this.$nextTick(() => {
        this.form.values.forEach((val, index) => {
          const host = this.valueHostEls[index]
          if (host) {
            this.valueFbxList[index] = this.createFbx(host, val)
          }
        })
      })
    },
    destroyValueFbxList() {
      this.valueFbxList.forEach(fbx => {
        if (fbx) fbx.destroy()
      })
      Object.values(this.valueHostEls).forEach(host => {
        if (host) host._fbx = null
      })
      this.valueFbxList = []
    },
    destroyFormulaTextBoxes() {
      if (this.cellPositionFbx) {
        const cellHost = this.$refs.cellPositionHost
        if (cellHost) cellHost._fbx = null
        this.cellPositionFbx.destroy()
        this.cellPositionFbx = null
      }
      this.activeFbx = null
      this.destroyValueFbxList()
      this.valueHostEls = {}
    },
    centerPopup() {
      const popupWidth = 600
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
      this.$nextTick(() => {
        const index = this.form.values.length - 1
        const host = this.valueHostEls[index]
        if (host && this.spread) {
          this.valueFbxList[index] = this.createFbx(host, '')
        }
      })
    },
    removeValue(index) {
      this.form.values.splice(index, 1)
      this.destroyValueFbxList()
      this.valueHostEls = {}
      this.$nextTick(() => {
        this.form.values.forEach((val, i) => {
          const host = this.valueHostEls[i]
          if (host && this.spread) {
            this.valueFbxList[i] = this.createFbx(host, val)
          }
        })
      })
    },
    addCondition() {
      this.form.conditions.push('')
    },
    removeCondition(index) {
      this.form.conditions.splice(index, 1)
    },
    collectFormData() {
      return {
        cellPosition: this.cellPositionFbx ? this.cellPositionFbx.text() : this.form.cellPosition,
        ruleName: this.form.ruleName,
        values: this.valueFbxList.map(fbx => fbx ? fbx.text() : ''),
        conditions: [...this.form.conditions],
        formula: this.form.formula,
        message: this.form.message,
      }
    },
    handleConfirm() {
      const formData = this.collectFormData()
      this.$emit('confirm', formData)
      this.$emit('close')
    },
  },
}
</script>
<style>
.formula-host>table>tbody>tr>td:nth-of-type(2) {
  display: none !important;
}
</style>
<style scoped>
.popup-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2000;
  pointer-events: none;
}

.popup {
  position: absolute;
  width: 600px;
  pointer-events: auto;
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
  cursor: move;
  user-select: none;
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

.form-row>label {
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

/* FormulaTextBox host */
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

.formula-host {
  width: 100%;
  min-height: 32px;
  display: flex;
  align-items: center;
  font-size: 12px;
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
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.value-row {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  overflow: hidden;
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

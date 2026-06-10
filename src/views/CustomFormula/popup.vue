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
          <!-- ====== 通用规则 ====== -->
          <div class="section">
            <div class="section-header">通用规则</div>

            <!-- 单元格位置 -->
            <div class="form-row">
              <label>单元格位置：</label>
              <div class="input-wrap">
                <div ref="cellPositionHost" class="formula-host"></div>
              </div>
            </div>

            <!-- 原始数据位置 -->
            <div class="form-row">
              <label>原始数据位置：</label>
              <div class="input-wrap">
                <div ref="rawDataHost" class="formula-host"></div>
              </div>
            </div>

            <!-- 是否多范围 -->
            <div class="form-row">
              <label>是否多范围：</label>
              <select v-model="form.multiRange" class="select-input">
                <option value="yes">是</option>
                <option value="no">否</option>
              </select>
            </div>

            <!-- 修约类型 -->
            <div class="form-row">
              <label>修约类型：</label>
              <select v-model="form.roundType" class="select-input">
                <option value="fda">四舍六入五成双</option>
                <option value="normal">常规修约</option>
              </select>
            </div>

            <!-- 设置条件 (only for 常规修约) -->
            <template v-if="form.roundType === 'normal'">
              <div class="section-sub-header">
                <span>设置条件</span>
                <span class="help-icon" title="条件中 @ 代表当前单元格的值">
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="7" stroke="#bbb" stroke-width="1.2" />
                    <text x="8" y="12" text-anchor="middle" fill="#bbb" font-size="11" font-weight="bold">?</text>
                  </svg>
                </span>
              </div>
              <div class="conditions-list">
                <div v-for="(cond, index) in form.conditions" :key="index" class="condition-row">
                  <span class="condition-index">{{ index + 1 }}</span>
                  <input v-model="form.conditions[index].expression" class="condition-input" placeholder="例: @ >= 1 && @ <= 100" />
                  <input v-model="form.conditions[index].interval" class="precision-input" placeholder="修约间隔" />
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
            </template>

            <!-- 保留小数位数 (only for 四舍六入五成双) -->
            <template v-if="form.roundType === 'fda'">
              <div class="form-row">
                <label>保留位数：</label>
                <input v-model="form.fdaPlaces" class="text-input" type="number" min="0" placeholder="保留小数点后几位" />
              </div>
            </template>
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
  name: 'RoundingPopup',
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
        rawDataPosition: '',
        multiRange: 'yes',
        roundType: 'fda',
        conditions: [
          { expression: '', interval: '' },
        ],
        fdaPlaces: '2',
      },
      cellPositionFbx: null,
      rawDataFbx: null,
      activeFbx: null,
      dragging: false,
      dragOffset: { x: 0, y: 0 },
    };
  },
  watch: {
    visible(val) {
      if (val) {
        if (this.initialData) {
          this.form = {
            cellPosition: this.initialData.cellPosition || '',
            rawDataPosition: this.initialData.rawDataPosition || '',
            multiRange: this.initialData.multiRange || 'yes',
            roundType: this.initialData.roundType || 'fda',
            conditions: this.initialData.conditions && this.initialData.conditions.length > 0
              ? this.initialData.conditions.map(c => ({ ...c }))
              : [{ expression: '', interval: '' }],
            fdaPlaces: this.initialData.fdaPlaces || '2',
          };
        } else {
          this.form = {
            cellPosition: '',
            rawDataPosition: '',
            multiRange: 'yes',
            roundType: 'fda',
            conditions: [{ expression: '', interval: '' }],
            fdaPlaces: '2',
          };
        }
        this.centerPopup();
        this.$nextTick(() => {
          this.initFormulaTextBox();
        });
      } else {
        this.destroyFormulaTextBox();
      }
    },
  },
  beforeUnmount() {
    this.destroyFormulaTextBox();
    this.stopDrag();
  },
  methods: {
    // ---- Drag ----
    startDrag(e) {
      if (e.target.closest('.close-btn')) return;
      this.dragging = true;
      this.dragOffset = {
        x: e.clientX - this.position.x,
        y: e.clientY - this.position.y,
      };
      document.addEventListener('mousemove', this.onDrag);
      document.addEventListener('mouseup', this.stopDrag);
    },
    onDrag(e) {
      if (!this.dragging) return;
      this.position = {
        x: e.clientX - this.dragOffset.x,
        y: e.clientY - this.dragOffset.y,
      };
    },
    stopDrag() {
      this.dragging = false;
      document.removeEventListener('mousemove', this.onDrag);
      document.removeEventListener('mouseup', this.stopDrag);
    },

    // ---- FormulaTextBox ----
    handlePopupMouseDown(e) {
      const host = e.target.closest('.formula-host');
      if (host && host._fbx) {
        e.preventDefault();
        if (this.activeFbx && this.activeFbx !== host._fbx) {
          this.activeFbx.endSelectMode();
        }
        const editable = host.querySelector('[contenteditable="true"]') || host;
        if (editable.contentEditable === 'true') {
          editable.focus();
          const range = document.createRange();
          const sel = window.getSelection();
          range.selectNodeContents(editable);
          range.collapse(false);
          sel.removeAllRanges();
          sel.addRange(range);
        }
        host._fbx.startSelectMode();
        this.activeFbx = host._fbx;
      } else {
        if (this.activeFbx) {
          this.activeFbx.endSelectMode();
          this.activeFbx = null;
        }
      }
    },
    createFbx(host, text) {
      host.innerHTML = '';
      const fbx = markRaw(new GC.Spread.Sheets.FormulaTextBox.FormulaTextBox(host, { rangeSelectMode: true }));
      fbx.workbook(this.spread);
      if (text) fbx.text(text);
      host._fbx = fbx;
      return fbx;
    },
    initFormulaTextBox() {
      if (!this.spread) return;
      const cellHost = this.$refs.cellPositionHost;
      if (cellHost && !this.cellPositionFbx) {
        this.cellPositionFbx = this.createFbx(cellHost, this.form.cellPosition);
      }
      const rawHost = this.$refs.rawDataHost;
      if (rawHost && !this.rawDataFbx) {
        this.rawDataFbx = this.createFbx(rawHost, this.form.rawDataPosition);
      }
    },
    destroyFormulaTextBox() {
      if (this.cellPositionFbx) {
        const cellHost = this.$refs.cellPositionHost;
        if (cellHost) cellHost._fbx = null;
        this.cellPositionFbx.destroy();
        this.cellPositionFbx = null;
      }
      if (this.rawDataFbx) {
        const rawHost = this.$refs.rawDataHost;
        if (rawHost) rawHost._fbx = null;
        this.rawDataFbx.destroy();
        this.rawDataFbx = null;
      }
      this.activeFbx = null;
    },

    // ---- Layout ----
    centerPopup() {
      const popupWidth = 600;
      const popupHeight = 560;
      this.position = {
        x: Math.max(20, (window.innerWidth - popupWidth) / 2),
        y: Math.max(20, (window.innerHeight - popupHeight) / 2),
      };
    },

    // ---- Conditions ----
    addCondition() {
      this.form.conditions.push({ expression: '', interval: '' });
    },
    removeCondition(index) {
      this.form.conditions.splice(index, 1);
    },

    // ---- Confirm ----
    collectFormData() {
      return {
        cellPosition: this.cellPositionFbx ? this.cellPositionFbx.text() : this.form.cellPosition,
        rawDataPosition: this.rawDataFbx ? this.rawDataFbx.text() : this.form.rawDataPosition,
        multiRange: this.form.multiRange,
        roundType: this.form.roundType,
        conditions: this.form.conditions.map(c => ({ ...c })),
        fdaPlaces: this.form.fdaPlaces,
      };
    },
    handleConfirm() {
      const formData = this.collectFormData();
      this.$emit('confirm', formData);
      this.$emit('close');
    },
  },
};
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
  scrollbar-gutter: stable;
}

.form-row {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.form-row>label {
  flex-shrink: 0;
  width: 100px;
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

.select-input {
  flex: 1;
  height: 32px;
  padding: 0 8px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 13px;
  color: #333;
  outline: none;
  background: #fff;
  transition: border-color 0.2s;
}

.select-input:focus {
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

.section-sub-header {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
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

/* Conditions list */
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
  flex: 3;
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

.precision-input {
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

.precision-input:focus {
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.12);
}

/* Delete button */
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

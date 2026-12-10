<template>
  <div class="demo-page">
    <div class="spread-container">
      <gc-spread-sheets-designer :styleInfo="styleInfo" @designerInitialized="initDesigner">
      </gc-spread-sheets-designer>
    </div>
    <button class="guide-float-btn" @click="handleStartGuide">使用引导</button>
    <Transition name="loading-fade">
      <div v-if="loading" class="loading-mask">
        <div class="loading-spinner">
          <div class="spinner-ring"></div>
          <span class="loading-text">{{ loadingText }}</span>
        </div>
      </div>
    </Transition>
    <Transition name="toast-fade">
      <div v-if="toast.show" :class="['toast', toast.type]">
        <span class="toast-icon">{{ toast.type === 'success' ? '✓' : '✕' }}</span>
        <span>{{ toast.message }}</span>
      </div>
    </Transition>
    <Transition name="modal">
      <div v-if="permDialog.show" class="modal-mask" @click.self="permDialog.show = false">
        <div class="modal-container">
          <div class="modal-header">
            <h3>权限管理</h3>
            <button class="modal-close" @click="permDialog.show = false">&times;</button>
          </div>
          <div class="modal-body">
            <p class="modal-cell-info">当前选中区域：<strong>{{ permDialog.cellInfo }}</strong></p>
            <p class="modal-tip">请选择可编辑此区域的身份：</p>
            <div class="perm-options">
              <label v-for="role in permRoles" :key="role.value" :class="['perm-card', { checked: permDialog.selected.includes(role.value) }]" @click.prevent="toggleRole(role.value)">
                <span :class="['perm-checkbox', { checked: permDialog.selected.includes(role.value) }]">
                  <span v-if="permDialog.selected.includes(role.value)" class="check-mark">✓</span>
                </span>
                <span class="perm-icon">{{ role.icon }}</span>
                <div class="perm-info">
                  <span class="perm-name">{{ role.label }}</span>
                  <span class="perm-desc">{{ role.desc }}</span>
                </div>
              </label>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-default" @click="permDialog.show = false">取消</button>
            <button class="btn btn-primary" @click="confirmPermission">确定</button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script>
import "@grapecity-software/spread-sheets/styles/gc.spread.sheets.excel2013white.css";
import "@grapecity-software/spread-sheets-designer/styles/gc.spread.sheets.designer.light.min.css";
import * as GC from "@grapecity-software/spread-sheets";
import "@grapecity-software/spread-sheets-print";
import "@grapecity-software/spread-sheets-shapes";
import "@grapecity-software/spread-sheets-datacharts-addon";
import "@grapecity-software/spread-sheets-slicers";
import "@grapecity-software/spread-sheets-pivot-addon";
import "@grapecity-software/spread-sheets-tablesheet";
import "@grapecity-software/spread-sheets-ganttsheet";
import "@grapecity-software/spread-sheets-reportsheet-addon";
import "@grapecity-software/spread-sheets-formula-panel";
import "@grapecity-software/spread-sheets-io";
import "@grapecity-software/spread-sheets-resources-zh";
import "@grapecity-software/spread-sheets-designer-resources-cn";
import * as GCDesigner from "@grapecity-software/spread-sheets-designer";
import { markRaw } from "vue";
import { startEditTemplateGuide } from '../../guide'
import { API_BASE } from '../../config'
import { applySpreadFont } from '../../utils/spreadFont'
GC.Spread.Common.CultureManager.culture("zh-cn")
//Please provide valid license key.
GC.Spread.Sheets.LicenseKey = "GrapeCity-Internal-Use-Only,E562651991126827#B1swIZzxWYmpjIyNHZisnOiwmbBJye0ICRiwiI34TUNZTd596K6tiWGJWeuNVQ4oEOlFWN0l5R9UHTQFERoVUM7kGanZWZzlzd0pkUtpUW6EjYxp5QsxUWh54TPl6UCl4NrQ5Sud5Z9dnQE9GWkRDeTJ4bwMkZCd5dkBlNpZFdv2kb7EVc9NHcwxEZIJVaS94UoNGc0pEZQJ7MMd5UWdWYOZGRnxkZWlTUm56bBBzTZRjd0JlSOdVR9dnWqlGN8tUT8QUUFhEU4tUZQlXSxlmYxlmczo6K03yVxNnMPZFMyUmeCdVezBFUvgGOOBjbFd6RyFHVHVncFJTQ4I5R6VXVmNEZmRzT8k4NZFGasdHUrImeY9GV6VWVSxmY7ZHeGh5ak56dkJ7KhZXYUFXVUJjZkdWe8IlcpVmS0VzLqZnSLVnbTlkZQZjM9MTYZdTSuFUaqBHTyJjQyolNNdTQpFjZC9kdGJGaBVncwcGcNx6NldkTkxkI0IyUiwiI7UTM7UzQ9YjI0ICSiwSN6kjNzgTMxgTM0IicfJye=#Qf35VfiEzQRdlI0IyQiwiI9EjL6BSKONEKTpEIkFWZyB7UiojIOJyebpjIkJHUiwiI6EDOzIDMggTMxETNyAjMiojI4J7QiwiIwpmLzVXajNXZt9iKs2WauMXdpN6cl5mLqwCcq9ybj9Se4l6YlBXYydmLqwicr9ybj9yc5l6YzVWbuoCLt36YuMXdpN6cl5mLqwibj9SbvNmL9RXajVGchJ7ZuoCLt36YuYXZklHdpNWZwFmcn9iKsA7b49yc5l6YzVWbuoCLt36YukHdpNWZwFmcn9iKsMXduMXdpN6cl5mLqwCcq9ybj9yc5l6YzVWbuoCLytmLvNmL9RXajVGchJ7ZuoiI0IyctRkIsIycs36bUJXZw3GblZXZEJiOiEmTDJCLlVnc4pjIsZXRiwiI7IDO6ITMxkTOxUjNyYTNiojIklkIs4XXiQnchh6QhRXYEJCLi86bpRXYy3mYhxGbvNkIsISSBJCLiQXZlh6U4RnbhdkIsICdlVGaTRncvBXZSJCLiUGbiFGV43mdpBlIbpjIMxNZ";
GC.Spread.Sheets.Designer.LicenseKey = "GrapeCity-Internal-Use-Only,E355896284189812#B1JpBInxmZiwSZzxWYmpjIyNHZisnOiwmbBJye0ICRiwiI34zZpZzZrYGS0VzMVp5TEd5dJx4LMhXbzEFV8gWNRJ7dSJTMxRHRK3SbtdWUtlXUhx6cSd7K6hDUlVkSEBjSoh4KwEje8E7NiFneR3WSxcmYT3iSIZDcHljZMdWRr2EO0tWOxkjTUlHdjN4UKd4T5N5dLNkZlVzR6AnYEFzLu5WM6R5cBJzbVNTbytkW5QTRQdXan3ibp3UUFBneadHcIx6c5lGZtZ7M6hGaCN7YLlVO4wWUDZnZZdWbNpENrFXO4RzKpRkV8EVWB5WSxRnc4tEZvNDS7hDbJpHd4old7pFS4hzRll7b9dzMTtGaKhUOkxmZN5ESXZWehNkR7clNzomTnBja0FlZzRmYw3kb0JUcVpGaoNXQYF7M8FnaNp6Mj3CVOJWe8dndvVTZnxmTyVGZSVjVi9USrcXd5llMGZkZCVFRzNzSRp7VMh4ZjhUNzNjWJxmdYNkI0IyUiwiI5YkRyczMxQjI0ICSiwCM9MDM4kzN8ETM0IicfJye35XX3JySUljRiojIDJCLikTMuYHIp84Qo86bkRWQtIXZudWazVGRtMlSkFWZyB7UiojIOJyebpjIkJHUiwiIzADN4IDMggTMxETNyAjMiojI4J7QiwiIwpmLvNmL9RXajVGchJ7ZuoCLwpmLvNmLzVXajNXZt9iKs46bj9Se4l6YlBXYydmLqwybp9yc5l6YzVWbuoCLytmLvNmL9RXajVGchJ7ZuoCLuNmLt36YukHdpNWZwFmcn9iKs46bj9idlRWe4l6YlBXYydmLqwyc59yc5l6YzVWbuoCLw3GduMXdpN6cl5mLqwSbvNmLzVXajNXZt9iKsAnauMXdpN6cl5mLqwicr9ybj9yc5l6YzVWbuoiI0IyctRkIsIycs36bUJXZw3GblZXZEJiOiEmTDJCLlVnc4pjIsZXRiwiIyEDO9gTM4gjM6kDO5UzMiojIklkIs4XXiQnchh6QhRXYEJCLiQXZlh6U4RnbhdkIsIibvlGdhJ7biFGbs36QiwiIJFkIsICdlVGaTRncvBXZSJCLiUGbiFGV43mdLBPI";

export default {
  name: 'EditTemplate',
  data() {
    let config = JSON.parse(JSON.stringify(GCDesigner.Spread.Sheets.Designer.DefaultConfig));
    let customOperation = {
      text: "自定义操作",
      id: "customOperation",
      buttonGroups: [{
        label: "保存模板",
        commandGroup: {
          commands: ["saveTemplate"]
        }
      }]
    }
    config.ribbon.push(customOperation)

    // 实现显示弹窗的命令
    let saveTemplate = {
      text: "保存模板",
      commandName: "saveTemplate",
      iconClass: "save-template-icon",
      bigButton: true,
      execute: () => {
        this.loading = true
        this.loadingText = '正在保存模板...'
        this.loadingStart = Date.now()
        this.spread.save(async (blob) => {
          try {
            let formData = new FormData()
            let file = new File([blob], `${this.id}.sjs`, { type: "application/zip" })
            formData.append("template", file)
            formData.append("id", this.id)
            const res = await fetch(`${API_BASE}/template/save`, {
              method: 'POST',
              body: formData
            })
            if (!res.ok) throw new Error(res.statusText)
            await this.hideLoading()
            this.showToast('保存成功', 'success')
          } catch (e) {
            await this.hideLoading()
            this.showToast('保存模板失败：' + e.message, 'error')
          }
        })
      }
    }
    if (!config.commandMap) {
      config.commandMap = {};
    }
    config.commandMap["saveTemplate"] = saveTemplate;

    // 控制自定义右键菜单显示条件
    let insertRowActive = "insertRowActive"

    let permissionMgr = {
      "text": "权限管理",
      commandName: "permissionMgr",
      iconClass: "permission-icon",
      execute: (context) => {
        const sheet = this.spread.getActiveSheet()
        const sels = sheet.getSelections()
        if (!sels || sels.length === 0) return
        const sel = sels[0]
        const row = sel.row
        const col = sel.col
        const rowCount = sel.rowCount
        const colCount = sel.colCount
        const startCell = GC.Spread.Sheets.CalcEngine.rangeToFormula(new GC.Spread.Sheets.Range(row, col, 1, 1))
        const endCell = GC.Spread.Sheets.CalcEngine.rangeToFormula(new GC.Spread.Sheets.Range(row + rowCount - 1, col + colCount - 1, 1, 1))
        let cellInfo = rowCount === 1 && colCount === 1 ? startCell : `${startCell}:${endCell}`
        if (sels.length > 1) {
          cellInfo = cellInfo + `和另外${sels.length - 1}个区域`
        }
        let tag = sheet.getTag(row, col)
        let selected = tag ? JSON.parse(tag) : []
        this.permDialog = { show: true, cellInfo, selected: selected, range: sels }
      }
    }
    // 追加自定义命令
    config.contextMenu.unshift("permissionMgr")
    config.commandMap.permissionMgr = permissionMgr

    return {
      config: config,
      styleInfo: {
        height: "100%",
        width: "100%"
      },
      spread: null,
      id: this.$route.params.id,
      loading: false,
      loadingText: '',
      loadingStart: 0,
      toast: { show: false, message: '', type: 'success' },
      permDialog: { show: false, cellInfo: '', selected: [] },
      permRoles: [
        { value: 'experimenter', label: '实验员', icon: '🧪', desc: '负责实验数据的录入与填报' },
        { value: 'analyst', label: '分析员', icon: '📊', desc: '负责数据的审核与分析确认' },
      ],
    }
  },
  methods: {
    handleStartGuide() {
      startEditTemplateGuide()
    },
    initDesigner(designer) {
      designer.setConfig(this.config)
      const spread = designer.getWorkbook()
      const sheet = spread.getActiveSheet()
      this.spread = markRaw(spread)
      // sheet.setValue(0, 0, '保存模板 Demo')
      window.spread = spread
      designer.activeRibbonTab("customOperation")
      this.initTemplate()
    },
    async initTemplate() {
      this.loading = true
      this.loadingText = '正在加载模板...'
      this.loadingStart = Date.now()
      try {
        const res = await fetch(`${API_BASE}/template/${this.id}`, {
          method: 'GET'
        })
        if (!res.ok) throw new Error(res.statusText)
        const blob = await res.blob()
        this.spread.open(blob, async () => {
          applySpreadFont(this.spread)
          console.log("拉取成功")
          await this.hideLoading()
        })
      } catch (e) {
        await this.hideLoading()
        this.showToast('拉取模板失败' + e.message, 'error')
      }
    },
    async hideLoading() {
      const elapsed = Date.now() - this.loadingStart
      if (elapsed < 500) {
        await new Promise(r => setTimeout(r, 500 - elapsed))
      }
      this.loading = false
    },
    showToast(message, type = 'success') {
      this.toast = { show: true, message, type }
      setTimeout(() => { this.toast.show = false }, 2000)
    },
    toggleRole(value) {
      const idx = this.permDialog.selected.indexOf(value)
      if (idx >= 0) {
        this.permDialog.selected.splice(idx, 1)
      } else {
        this.permDialog.selected.push(value)
      }
    },
    confirmPermission() {
      const names = this.permDialog.selected.map(v => this.permRoles.find(r => r.value === v).label)
      console.log(`区域 ${this.permDialog.cellInfo} 允许编辑的身份：`, names)
      this.permDialog.show = false
      this.showToast('权限设置已保存', 'success')
      let sels = this.permDialog.range
      sels.forEach(sel => {
        this.spread.getActiveSheet().getRange(sel.row, sel.col, sel.rowCount, sel.colCount).tag(JSON.stringify(this.permDialog.selected))
      })
    },
  },
}
</script>

<style>
.save-template-icon {
  background-image: url("../../assets/save.svg");
}

.permission-icon {
  background-image: url("../../assets/permission.svg");
  background-size: contain;
}

.guide-float-btn {
  position: fixed;
  top: 16px;
  right: 16px;
  z-index: 9999;
  background: #fff;
  color: #1890ff;
  border: 1px solid #1890ff;
  border-radius: 4px;
  padding: 6px 16px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.guide-float-btn:hover {
  background: #e6f7ff;
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.25);
}
</style>

<style scoped>
.loading-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.7);
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
}

.loading-spinner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.spinner-ring {
  width: 36px;
  height: 36px;
  border: 3px solid #e8ecf1;
  border-top-color: #1890ff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-text {
  font-size: 14px;
  color: #666;
}

.loading-fade-enter-active,
.loading-fade-leave-active {
  transition: opacity 0.2s ease;
}

.loading-fade-enter-from,
.loading-fade-leave-to {
  opacity: 0;
}

/* Toast 提示 */
.toast {
  position: fixed;
  top: 40px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 99999;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 24px;
  border-radius: 6px;
  font-size: 14px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.toast.success {
  background: #f6ffed;
  color: #52c41a;
  border: 1px solid #b7eb8f;
}

.toast.error {
  background: #fff2f0;
  color: #ff4d4f;
  border: 1px solid #ffccc7;
}

.toast-icon {
  font-weight: 700;
  font-size: 16px;
}

.toast-fade-enter-active {
  transition: all 0.3s ease;
}

.toast-fade-leave-active {
  transition: all 0.3s ease;
}

.toast-fade-enter-from,
.toast-fade-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-12px);
}

/* 权限弹窗 */
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.35);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-container {
  background: #fff;
  border-radius: 8px;
  width: 400px;
  max-width: 90vw;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.15);
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1a1a2e;
}

.modal-close {
  background: none;
  border: none;
  font-size: 20px;
  color: #999;
  cursor: pointer;
  line-height: 1;
  padding: 4px;
  transition: color 0.2s;
}

.modal-close:hover {
  color: #333;
}

.modal-body {
  padding: 20px 24px;
}

.modal-cell-info {
  margin: 0 0 12px;
  font-size: 13px;
  color: #666;
}

.modal-cell-info strong {
  color: #1890ff;
}

.modal-tip {
  margin: 0 0 14px;
  font-size: 14px;
  color: #333;
}

.perm-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.perm-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: 2px solid #e8ecf1;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  user-select: none;
}

.perm-card:hover {
  border-color: #b3d8ff;
  background: #f8fbff;
}

.perm-card.checked {
  border-color: #1890ff;
  background: #e6f7ff;
}

.perm-checkbox {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border: 2px solid #d9d9d9;
  border-radius: 4px;
  flex-shrink: 0;
  transition: all 0.2s;
}

.perm-checkbox.checked {
  background: #1890ff;
  border-color: #1890ff;
}

.check-mark {
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
}

.perm-icon {
  font-size: 24px;
  flex-shrink: 0;
}

.perm-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.perm-name {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.perm-desc {
  font-size: 12px;
  color: #999;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 24px 16px;
}

.btn {
  height: 32px;
  padding: 0 16px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  border: 1px solid #d9d9d9;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn-primary {
  background: #1890ff;
  color: #fff;
  border-color: #1890ff;
}

.btn-primary:hover {
  background: #40a9ff;
  border-color: #40a9ff;
}

.btn-default {
  background: #fff;
  color: #333;
}

.btn-default:hover {
  color: #1890ff;
  border-color: #1890ff;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-active .modal-container,
.modal-leave-active .modal-container {
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-container,
.modal-leave-to .modal-container {
  transform: scale(0.95) translateY(-10px);
  opacity: 0;
}
</style>

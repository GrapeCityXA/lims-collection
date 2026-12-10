<template>
  <div class="demo-page">
    <div class="spread-container">
      <gc-spread-sheets-designer :config="config" :styleInfo="styleInfo" @designerInitialized="initDesigner">
      </gc-spread-sheets-designer>
    </div>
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
import "@grapecity-software/spread-sheets-designer";
import { markRaw } from "vue";
import { API_BASE } from '../../config'
import { applySpreadFont } from '../../utils/spreadFont'
GC.Spread.Common.CultureManager.culture("zh-cn")
//Please provide valid license key.
GC.Spread.Sheets.LicenseKey = "GrapeCity-Internal-Use-Only,E562651991126827#B1swIZzxWYmpjIyNHZisnOiwmbBJye0ICRiwiI34TUNZTd596K6tiWGJWeuNVQ4oEOlFWN0l5R9UHTQFERoVUM7kGanZWZzlzd0pkUtpUW6EjYxp5QsxUWh54TPl6UCl4NrQ5Sud5Z9dnQE9GWkRDeTJ4bwMkZCd5dkBlNpZFdv2kb7EVc9NHcwxEZIJVaS94UoNGc0pEZQJ7MMd5UWdWYOZGRnxkZWlTUm56bBBzTZRjd0JlSOdVR9dnWqlGN8tUT8QUUFhEU4tUZQlXSxlmYxlmczo6K03yVxNnMPZFMyUmeCdVezBFUvgGOOBjbFd6RyFHVHVncFJTQ4I5R6VXVmNEZmRzT8k4NZFGasdHUrImeY9GV6VWVSxmY7ZHeGh5ak56dkJ7KhZXYUFXVUJjZkdWe8IlcpVmS0VzLqZnSLVnbTlkZQZjM9MTYZdTSuFUaqBHTyJjQyolNNdTQpFjZC9kdGJGaBVncwcGcNx6NldkTkxkI0IyUiwiI7UTM7UzQ9YjI0ICSiwSN6kjNzgTMxgTM0IicfJye=#Qf35VfiEzQRdlI0IyQiwiI9EjL6BSKONEKTpEIkFWZyB7UiojIOJyebpjIkJHUiwiI6EDOzIDMggTMxETNyAjMiojI4J7QiwiIwpmLzVXajNXZt9iKs2WauMXdpN6cl5mLqwCcq9ybj9Se4l6YlBXYydmLqwicr9ybj9yc5l6YzVWbuoCLt36YuMXdpN6cl5mLqwibj9SbvNmL9RXajVGchJ7ZuoCLt36YuYXZklHdpNWZwFmcn9iKsA7b49yc5l6YzVWbuoCLt36YukHdpNWZwFmcn9iKsMXduMXdpN6cl5mLqwCcq9ybj9yc5l6YzVWbuoCLytmLvNmL9RXajVGchJ7ZuoiI0IyctRkIsIycs36bUJXZw3GblZXZEJiOiEmTDJCLlVnc4pjIsZXRiwiI7IDO6ITMxkTOxUjNyYTNiojIklkIs4XXiQnchh6QhRXYEJCLi86bpRXYy3mYhxGbvNkIsISSBJCLiQXZlh6U4RnbhdkIsICdlVGaTRncvBXZSJCLiUGbiFGV43mdpBlIbpjIMxNZ";
GC.Spread.Sheets.Designer.LicenseKey = "GrapeCity-Internal-Use-Only,E355896284189812#B1JpBInxmZiwSZzxWYmpjIyNHZisnOiwmbBJye0ICRiwiI34zZpZzZrYGS0VzMVp5TEd5dJx4LMhXbzEFV8gWNRJ7dSJTMxRHRK3SbtdWUtlXUhx6cSd7K6hDUlVkSEBjSoh4KwEje8E7NiFneR3WSxcmYT3iSIZDcHljZMdWRr2EO0tWOxkjTUlHdjN4UKd4T5N5dLNkZlVzR6AnYEFzLu5WM6R5cBJzbVNTbytkW5QTRQdXan3ibp3UUFBneadHcIx6c5lGZtZ7M6hGaCN7YLlVO4wWUDZnZZdWbNpENrFXO4RzKpRkV8EVWB5WSxRnc4tEZvNDS7hDbJpHd4old7pFS4hzRll7b9dzMTtGaKhUOkxmZN5ESXZWehNkR7clNzomTnBja0FlZzRmYw3kb0JUcVpGaoNXQYF7M8FnaNp6Mj3CVOJWe8dndvVTZnxmTyVGZSVjVi9USrcXd5llMGZkZCVFRzNzSRp7VMh4ZjhUNzNjWJxmdYNkI0IyUiwiI5YkRyczMxQjI0ICSiwCM9MDM4kzN8ETM0IicfJye35XX3JySUljRiojIDJCLikTMuYHIp84Qo86bkRWQtIXZudWazVGRtMlSkFWZyB7UiojIOJyebpjIkJHUiwiIzADN4IDMggTMxETNyAjMiojI4J7QiwiIwpmLvNmL9RXajVGchJ7ZuoCLwpmLvNmLzVXajNXZt9iKs46bj9Se4l6YlBXYydmLqwybp9yc5l6YzVWbuoCLytmLvNmL9RXajVGchJ7ZuoCLuNmLt36YukHdpNWZwFmcn9iKs46bj9idlRWe4l6YlBXYydmLqwyc59yc5l6YzVWbuoCLw3GduMXdpN6cl5mLqwSbvNmLzVXajNXZt9iKsAnauMXdpN6cl5mLqwicr9ybj9yc5l6YzVWbuoiI0IyctRkIsIycs36bUJXZw3GblZXZEJiOiEmTDJCLlVnc4pjIsZXRiwiIyEDO9gTM4gjM6kDO5UzMiojIklkIs4XXiQnchh6QhRXYEJCLiQXZlh6U4RnbhdkIsIibvlGdhJ7biFGbs36QiwiIJFkIsICdlVGaTRncvBXZSJCLiUGbiFGV43mdLBPI";

export default {
  name: 'FillTemplate',
  data() {

    let config = JSON.parse(JSON.stringify(GC.Spread.Sheets.Designer.DefaultConfig))
    config.ribbon = config.ribbon.filter(r => {
      return r.id == "home"
    })
    config.ribbon[0].buttonGroups = config.ribbon[0].buttonGroups.filter(bg => {
      return bg.thumbnailClass == "ribbon-thumbnail-undoredo" || bg.thumbnailClass == "ribbon-thumbnail-clipboard" || bg.indicator == "indicatorFonts" || bg.indicator == "indicatorAlignment"
    })
    config.commandMap = config.commandMap || {};
    let cmds = ["fontFamily", "fontSize", "increaseFontsize", "decreaseFontsize", "fontWeight", "fontItalic", "fontUnderline", "fontDoubleUnderline", "bottomBorder", "topBorder", "leftBorder", "rightBorder", "noBorder", "allBorder", "outsideBorder", "thickBoxBorder", "bottomDoubleBorder", "thickBottomBorder", "topBottomBorder", "topThickBottomBorder", "topDoubleBottomBorder", "moreBorder", "backColor", "foreColor", "topAlign", "middleAlign", "bottomAlign", "angleCounterclockwise", "angleClockwise", "verticalText", "rotateTextUp", "rotateTextDown", "formatCellAlignment", "leftAlign", "centerAlign", "rightAlign", "decreaseIndent", "increaseIndent", "wrapText"]
    cmds.forEach(cname => {
      let cmd = GC.Spread.Sheets.Designer.getCommand(cname)
      cmd.enableContext = "!IsSelectionLocked"
      config.commandMap[cname] = cmd;
    })

    let customFileMenu = {
      text: "自定义操作",
      id: "customFileMenu",
      buttonGroups: [{
        label: "保存数据",
        commandGroup: {
          commands: ["saveData"]
        }
      }]
    }
    config.ribbon.push(customFileMenu)

    // 实现显示弹窗的命令
    let saveData = {
      text: "保存数据",
      commandName: "saveData",
      iconClass: "save-template-icon",
      bigButton: true,
      execute: async () => {
        this.loading = true
        this.loadingText = '正在保存数据...'
        this.loadingStart = Date.now()
        let data = this.spread.getActiveSheet().getDataSource().getSource()
        console.log(data)
        await this.hideLoading()
        this.showToast('保存成功', 'success')
      }
    }
    config.commandMap.saveData = saveData

    return {
      config: config,
      styleInfo: {
        height: "100%",
        width: "100%"
      },
      spread: null,
      designer: null,
      id: this.$route.params.id,
      loading: false,
      loadingText: '',
      loadingStart: 0,
      currentUserRole: "",
      toast: { show: false, message: '', type: 'success' },
    }
  },
  mounted() {
    this.currentUserRole = this.$route.params.role
    console.log(this.currentUserRole)
  },
  methods: {
    initDesigner(designer) {
      const spread = designer.getWorkbook()
      const sheet = spread.getActiveSheet()
      this.designer = designer
      this.spread = markRaw(spread)
      window.spread = spread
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
          console.log("拉取成功")
          applySpreadFont(this.spread)
          let sheet = this.spread.getActiveSheet()
          sheet.setDataSource(new GC.Spread.Sheets.Bindings.CellBindingSource({}))
          this.setPermissions()
          this.bindEvent()
          await this.hideLoading()
        })
      } catch (e) {
        await this.hideLoading()
        alert('拉取模板失败' + e.message)
        this.bindEvent()
      }
    },
    showToast(message, type = 'success') {
      this.toast = { show: true, message, type }
      setTimeout(() => { this.toast.show = false }, 2000)
    },
    async hideLoading() {
      const elapsed = Date.now() - this.loadingStart
      if (elapsed < 1000) {
        await new Promise(r => setTimeout(r, 1000 - elapsed))
      }
      this.loading = false
    },
    setPermissions() {
      let sheet = this.spread.getActiveSheet()
      sheet.options.isProtected = true
      let usedRange = sheet.getUsedRange(GC.Spread.Sheets.UsedRangeType.tag)
      if (!usedRange) {
        return
      }
      if (!usedRange.rowCount || usedRange.rowCount == -1) {
        usedRange.rowCount = sheet.getRowCount()
      }
      if (!usedRange.colCount || usedRange.colCount == -1) {
        usedRange.colCount = sheet.getColCount()
      }
      
      this.spread.suspendPaint()
      for (let r = usedRange.row; r < usedRange.row + usedRange.rowCount; r++) {
        for (let c = usedRange.col; c < usedRange.col + usedRange.colCount; c++) {
          let tag = sheet.getTag(r, c)
          if (tag) {
            // Apply permission logic based on tag
            let selected = JSON.parse(tag)
            // Example permission logic - replace with actual implementation
            if (selected.includes(this.currentUserRole)) {
              sheet.getRange(r, c, 1, 1).locked(false)
              sheet.getRange(r, c, 1, 1).backColor('#EBF5FF')
            } else {
              sheet.getRange(r, c, 1, 1).locked(true)
            }
          }
        }
      }

      this.spread.resumePaint()
    },
    bindEvent() {
      let IsSelectionLocked = true
      this.spread.bind(GC.Spread.Sheets.Events.SelectionChanged, (sender, args) => {
        IsSelectionLocked = false
        if (args.sheet.options.isProtected) {
          args.newSelections.forEach(sel => {
            for (let r = sel.row; r < sel.row + sel.rowCount; r++) {
              for (let c = sel.col; c < sel.col + sel.colCount; c++) {
                let locked = args.sheet.getRange(r, c, 1, 1).locked()
                if (locked) {
                  IsSelectionLocked = true
                }
              }
            }
          })
        }
        this.designer.setData("IsSelectionLocked", IsSelectionLocked)
      });
    }
  },
}
</script>

<style>
.save-template-icon {
  background-image: url("../../assets/save.svg");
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
</style>

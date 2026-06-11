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
  </div>
</template>

<script>
import "@grapecity-software/spread-sheets/styles/gc.spread.sheets.excel2013white.css";
import "@grapecity-software/spread-sheets-designer/styles/gc.spread.sheets.designer.min.css";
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
      execute: () => {
        // this.loading = true
        // this.loadingText = '正在保存数据...'
        // this.loadingStart = Date.now()
        // this.spread.save(async (blob) => {
        //   try {
        //     let formData = new FormData()
        //     formData.append("template", blob)
        //     formData.append("id", this.id)
        //     const res = await fetch('http://localhost:8081/template/save', {
        //       method: 'POST',
        //       body: formData
        //     })
        //     if (!res.ok) throw new Error(res.statusText)
        //     await this.hideLoading()
        //     this.showToast('保存成功', 'success')
        //   } catch (e) {
        //     await this.hideLoading()
        //     this.showToast('保存模板失败：' + e.message, 'error')
        //   }
        // })
      }
    }
    config.commandMap.saveData = saveData

    return {
      config: config,
      styleInfo: {
        height: "100vh",
        width: "100vw"
      },
      spread: null,
      designer: null,
      id: this.$route.params.id,
      loading: false,
      loadingText: '',
      loadingStart: 0,
      currentUserRole: ""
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
        const res = await fetch(`http://localhost:8081/template/${this.id}`, {
          method: 'GET'
        })
        if (!res.ok) throw new Error(res.statusText)
        const blob = await res.blob()
        this.spread.open(blob, async () => {
          console.log("拉取成功")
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
    async hideLoading() {
      const elapsed = Date.now() - this.loadingStart
      if (elapsed < 1000) {
        await new Promise(r => setTimeout(r, 1000 - elapsed))
      }
      this.loading = false
    },
    setPermissions() {
      this.spread.suspendPaint()
      let sheet = this.spread.getActiveSheet()
      sheet.options.isProtected = true
      let usedRange = sheet.getUsedRange(GC.Spread.Sheets.UsedRangeType.tag)
      if(!usedRange) {
        return
      }
      if (!usedRange.rowCount || usedRange.rowCount == -1) {
        usedRange.rowCount = sheet.getRowCount()
      }
      if(!usedRange.colCount || usedRange.colCount == -1) {
        usedRange.colCount = sheet.getColCount()
      }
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
</style>

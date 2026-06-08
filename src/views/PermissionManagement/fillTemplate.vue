<template>
  <div class="demo-page">
    <div class="spread-container">
      <gc-spread-sheets :hostStyle="styleInfo" @workbookInitialized="initWorkbook">
      </gc-spread-sheets>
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
import { markRaw } from "vue";

export default {
  name: 'FillTemplate',
  data() {

    return {
      styleInfo: {
        height: "100vh",
        width: "100vw"
      },
      spread: null,
      id: 1,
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
    initWorkbook(workbook) {
      const spread = workbook
      const sheet = spread.getActiveSheet()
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
          await this.hideLoading()
        })
      } catch (e) {
        await this.hideLoading()
        alert('拉取模板失败' + e.message)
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
    }
  },
}
</script>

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

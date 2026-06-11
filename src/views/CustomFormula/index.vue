<template>
  <div class="demo-page">
    <div class="spread-container">
      <gc-spread-sheets-designer :styleInfo="styleInfo" @designerInitialized="initDesigner">
      </gc-spread-sheets-designer>
    </div>
    <button class="guide-float-btn" @click="handleStartGuide">使用引导</button>
    <RoundingPopup :visible="showPopup" :spread="spread" :initialData="currentRuleData" @close="showPopup = false" @confirm="handleConfirm" />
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
import * as GCDesigner from "@grapecity-software/spread-sheets-designer";
import { markRaw } from "vue";

import RoundingPopup from './popup.vue'
import { startCustomFormulaGuide } from '../../guide'
import sjsUrl from "../../assets/数据修约.sjs?url";

// ---- Custom rounding functions ----
const RoundingFunctions = {
  normal: createRoundingFunction('REGULARROUNDING', 'normal'),
}

// ---- FDA (四舍六入五成双) custom function ----
function createFdaFunction() {
  const Fn = function () {
    GC.Spread.CalcEngine.Functions.Function.call(this, 'FDA', 1, 2)
  }
  Fn.prototype = new GC.Spread.CalcEngine.Functions.Function()
  Fn.prototype.constructor = Fn
  Fn.prototype.evaluate = function (value, places) {
    if (isNaN(parseFloat(value)) || isNaN(parseInt(places))) return '#VALUE!'
    if (places < 0) return value
    var num = value < 0 ? -value : value
    var v = Number(num)
    var s = v + ''
    var result = ''
    if (s.indexOf('.') !== -1) {
      var s_1 = s.substring(s.indexOf('.') + 1)
      if (s_1.length === parseInt(places) + 1) {
        if (s_1.endsWith('5')) {
          var s_2 = s.substr(0, s.length - 1)
          var n = Number(s_2)
          var s_n = n.toFixed(places)
          var x = s_n.substring(s_n.length - 1)
          if (Number(x) % 2 === 0) {
            result = s_n
          }
        }
      }
    }
    if (result === '') {
      result = v.toFixed(places)
    }
    if (value < 0) {
      result = '-' + result
      if (result.startsWith('-0') && Number(result) === 0) {
        result = result.substring(1)
      }
    }
    return Number(result)
  }
  return Fn
}

function createRoundingFunction(name, roundType) {
  const Fn = function () {
    GC.Spread.CalcEngine.Functions.Function.call(this, name, 3, 255)
  }
  Fn.prototype = new GC.Spread.CalcEngine.Functions.Function()
  Fn.prototype.constructor = Fn
  Fn.prototype.evaluate = function (value) {
    // args: value (from rawDataPosition cell ref), condition1, interval1, [condition2, interval2, ...]
    const args = Array.prototype.slice.call(arguments)
    if (args.length < 3 || (args.length - 1) % 2 !== 0) return '#VALUE!'

    if (typeof value !== 'number') return value

    // Iterate condition/interval pairs (starting from index 1)
    for (let i = 1; i < args.length - 1; i += 2) {
      const condition = String(args[i])
      const interval = parseFloat(args[i + 1])
      if (isNaN(interval) || interval <= 0) continue

      // Replace @ with actual value and evaluate condition
      const expr = condition.replace(/@/g, '(' + value + ')')
      let matched = false
      try {
        matched = new Function('return ' + expr)()
      } catch (e) {
        continue
      }
      if (matched) {
        return applyRounding(value, interval, roundType)
      }
    }
    // No condition matched, return original value
    return value
  }
  return Fn
}

function applyRounding(value, interval, roundType) {
  switch (roundType) {
    case 'up':
      return Math.ceil(value / interval) * interval
    case 'down':
      return Math.floor(value / interval) * interval
    default:
      return Math.round(value / interval) * interval
  }
}

export default {
  name: 'CustomFormula',
  components: { RoundingPopup },
  data() {
    let config = JSON.parse(JSON.stringify(GCDesigner.Spread.Sheets.Designer.DefaultConfig));
    let customOperation = {
      text: "自定义操作",
      id: "customOperation",
      buttonGroups: [{
        label: "修约",
        commandGroup: {
          commands: ["showPopup"]
        }
      }]
    }
    config.ribbon.push(customOperation)

    // 实现显示弹窗的命令
    let showPopup = {
      text: "数据修约",
      commandName: "showPopup",
      iconClass: "show-popup-icon",
      bigButton: true,
      execute: () => {
        this.currentRuleData = null
        // Look up saved rule for the active cell
        if (this.spread) {
          const sheet = this.spread.getActiveSheet()
          const row = sheet.getActiveRowIndex()
          const col = sheet.getActiveColumnIndex()
          const sheetName = sheet.name()
          const cellRef = sheetName + '!' + this.indexToColumnLabel(col) + (row + 1)
          if (this.roundingRules[cellRef]) {
            this.currentRuleData = this.roundingRules[cellRef]
          } else {
            this.currentRuleData = {
              cellPosition: '=' + cellRef,
              rawDataPosition: '',
              roundType: 'fda',
              conditions: [{ expression: '', interval: '' }],
              fdaPlaces: '2',
            }
          }
        }
        this.showPopup = true;
      }
    }
    if (!config.commandMap) {
      config.commandMap = {};
    }
    config.commandMap["showPopup"] = showPopup;
    return {
      showPopup: false,
      config: config,
      styleInfo: {
        height: "100vh",
        width: "100vw"
      },
      spread: null,
      roundingRules: {},   // keyed by cell reference string like "Sheet1!A3"
      currentRuleData: null,  // data to pre-fill popup
    }
  },
  methods: {
    handleStartGuide() {
      startCustomFormulaGuide()
    },
    initDesigner(designer) {
      designer.setConfig(this.config)
      const spread = designer.getWorkbook()
      const sheet = spread.getActiveSheet()
      this.spread = markRaw(spread)
      sheet.setValue(0, 0, '自定义公式修约 Demo')
      window.spread = spread
      designer.activeRibbonTab("customOperation")
      fetch(sjsUrl).then(res => res.blob()).then(blob => {
        spread.open(blob, ()=>{
          // Register custom rounding functions
          Object.values(RoundingFunctions).forEach(Fn => {
            spread.addCustomFunction(new Fn())
          })
          spread.addCustomFunction(new (createFdaFunction())())
        })
      })
    },
    handleConfirm(formData) {
      console.log('确认修约规则：', formData)
      if (!this.spread) return

      // Save rule keyed by cell position
      let key = formData.cellPosition
      if (key.startsWith('=')) key = key.substring(1)
      this.roundingRules[key] = {
        ...formData,
        conditions: formData.conditions.map(c => ({ ...c })),
      }

      // Parse the target cell range (where to set the formula)
      const cells = this.parseCellRange(formData.cellPosition)
      if (!cells || cells.length === 0) return

      // Build rawDataPosition reference for the first argument
      let rawRef = formData.rawDataPosition || ''
      if (rawRef.startsWith('=')) rawRef = rawRef.substring(1)

      let formula
      if (formData.roundType === 'fda') {
        // FDA (四舍六入五成双): =FDA(rawRef, places)
        const places = formData.fdaPlaces || '0'
        formula = '=FDA(' + rawRef + ',' + places + ')'
      } else {
        // 常规修约: =REGULARROUNDING(rawRef, "condition1", interval1, ...)
        const formulaArgs = [rawRef]
        formData.conditions.forEach(c => {
          if (c.expression) {
            formulaArgs.push('"' + c.expression.replace(/"/g, '""') + '"')
            formulaArgs.push(c.interval || '0')
          }
        })
        formula = '=REGULARROUNDING(' + formulaArgs.join(',') + ')'
      }

      const sheet = this.spread.getActiveSheet()
      cells.forEach(({ row, col }) => {
        sheet.setFormula(row, col, formula)
      })

      console.log('Applied formula:', formula, 'to cells:', cells)
    },
    indexToColumnLabel(col) {
      let label = ''
      let n = col + 1
      while (n > 0) {
        n--
        label = String.fromCharCode(65 + (n % 26)) + label
        n = Math.floor(n / 26)
      }
      return label
    },
    /**
     * Parse a cell reference string (e.g. "A2") to {row, col}
     */
    parseSingleCell(ref) {
      const match = ref.match(/^([A-Z]+)(\d+)$/i)
      if (!match) return null
      const colStr = match[1].toUpperCase()
      const rowNum = parseInt(match[2], 10)
      let col = 0
      for (let i = 0; i < colStr.length; i++) {
        col = col * 26 + (colStr.charCodeAt(i) - 64)
      }
      return { row: rowNum - 1, col: col - 1 }
    },
    /**
     * Parse a cell position string like "=Sheet1!B2:B3" or "Sheet1!B2" or "=A2"
     * Returns array of {row, col} objects for all cells in the range
     */
    parseCellRange(cellPosition) {
      if (!cellPosition) return null
      let ref = cellPosition.startsWith('=') ? cellPosition.substring(1) : cellPosition
      // Remove sheet name
      const bangIndex = ref.lastIndexOf('!')
      if (bangIndex >= 0) {
        ref = ref.substring(bangIndex + 1)
      }
      // Check for range: "B2:B3"
      const rangeMatch = ref.match(/^([A-Z]+\d+):([A-Z]+\d+)$/i)
      if (rangeMatch) {
        const start = this.parseSingleCell(rangeMatch[1])
        const end = this.parseSingleCell(rangeMatch[2])
        if (!start || !end) return null
        const cells = []
        for (let r = Math.min(start.row, end.row); r <= Math.max(start.row, end.row); r++) {
          for (let c = Math.min(start.col, end.col); c <= Math.max(start.col, end.col); c++) {
            cells.push({ row: r, col: c })
          }
        }
        return cells
      }
      // Single cell
      const cell = this.parseSingleCell(ref)
      if (cell) return [cell]
      return null
    },
  },
}
</script>

<style>
.show-popup-icon {
  background-image: url("../../assets/numerical-rounding.svg");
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

<template>
  <div class="demo-page">
    <div class="spread-container">
      <gc-spread-sheets-designer :styleInfo="styleInfo" @designerInitialized="initDesigner">
      </gc-spread-sheets-designer>
    </div>
    <button class="guide-float-btn" @click="handleStartGuide">使用引导</button>
    <ValidationPopup :visible="showPopup" :spread="spread" :initialData="currentRuleData" @close="showPopup = false" @confirm="handleConfirm" />
    <GithubLink path="src/views/DataValidation" />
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

import ValidationPopup from './popup.vue'
import { startDataValidationGuide } from '../../guide'
import { applySpreadFont } from '../../utils/spreadFont'
import sjsUrl from "../../assets/dataValidation.sjs?url";
GC.Spread.Common.CultureManager.culture("zh-cn")
//Please provide valid license key.
GC.Spread.Sheets.LicenseKey = "GrapeCity-Internal-Use-Only,E562651991126827#B1swIZzxWYmpjIyNHZisnOiwmbBJye0ICRiwiI34TUNZTd596K6tiWGJWeuNVQ4oEOlFWN0l5R9UHTQFERoVUM7kGanZWZzlzd0pkUtpUW6EjYxp5QsxUWh54TPl6UCl4NrQ5Sud5Z9dnQE9GWkRDeTJ4bwMkZCd5dkBlNpZFdv2kb7EVc9NHcwxEZIJVaS94UoNGc0pEZQJ7MMd5UWdWYOZGRnxkZWlTUm56bBBzTZRjd0JlSOdVR9dnWqlGN8tUT8QUUFhEU4tUZQlXSxlmYxlmczo6K03yVxNnMPZFMyUmeCdVezBFUvgGOOBjbFd6RyFHVHVncFJTQ4I5R6VXVmNEZmRzT8k4NZFGasdHUrImeY9GV6VWVSxmY7ZHeGh5ak56dkJ7KhZXYUFXVUJjZkdWe8IlcpVmS0VzLqZnSLVnbTlkZQZjM9MTYZdTSuFUaqBHTyJjQyolNNdTQpFjZC9kdGJGaBVncwcGcNx6NldkTkxkI0IyUiwiI7UTM7UzQ9YjI0ICSiwSN6kjNzgTMxgTM0IicfJye=#Qf35VfiEzQRdlI0IyQiwiI9EjL6BSKONEKTpEIkFWZyB7UiojIOJyebpjIkJHUiwiI6EDOzIDMggTMxETNyAjMiojI4J7QiwiIwpmLzVXajNXZt9iKs2WauMXdpN6cl5mLqwCcq9ybj9Se4l6YlBXYydmLqwicr9ybj9yc5l6YzVWbuoCLt36YuMXdpN6cl5mLqwibj9SbvNmL9RXajVGchJ7ZuoCLt36YuYXZklHdpNWZwFmcn9iKsA7b49yc5l6YzVWbuoCLt36YukHdpNWZwFmcn9iKsMXduMXdpN6cl5mLqwCcq9ybj9yc5l6YzVWbuoCLytmLvNmL9RXajVGchJ7ZuoiI0IyctRkIsIycs36bUJXZw3GblZXZEJiOiEmTDJCLlVnc4pjIsZXRiwiI7IDO6ITMxkTOxUjNyYTNiojIklkIs4XXiQnchh6QhRXYEJCLi86bpRXYy3mYhxGbvNkIsISSBJCLiQXZlh6U4RnbhdkIsICdlVGaTRncvBXZSJCLiUGbiFGV43mdpBlIbpjIMxNZ";
GC.Spread.Sheets.Designer.LicenseKey = "GrapeCity-Internal-Use-Only,E355896284189812#B1JpBInxmZiwSZzxWYmpjIyNHZisnOiwmbBJye0ICRiwiI34zZpZzZrYGS0VzMVp5TEd5dJx4LMhXbzEFV8gWNRJ7dSJTMxRHRK3SbtdWUtlXUhx6cSd7K6hDUlVkSEBjSoh4KwEje8E7NiFneR3WSxcmYT3iSIZDcHljZMdWRr2EO0tWOxkjTUlHdjN4UKd4T5N5dLNkZlVzR6AnYEFzLu5WM6R5cBJzbVNTbytkW5QTRQdXan3ibp3UUFBneadHcIx6c5lGZtZ7M6hGaCN7YLlVO4wWUDZnZZdWbNpENrFXO4RzKpRkV8EVWB5WSxRnc4tEZvNDS7hDbJpHd4old7pFS4hzRll7b9dzMTtGaKhUOkxmZN5ESXZWehNkR7clNzomTnBja0FlZzRmYw3kb0JUcVpGaoNXQYF7M8FnaNp6Mj3CVOJWe8dndvVTZnxmTyVGZSVjVi9USrcXd5llMGZkZCVFRzNzSRp7VMh4ZjhUNzNjWJxmdYNkI0IyUiwiI5YkRyczMxQjI0ICSiwCM9MDM4kzN8ETM0IicfJye35XX3JySUljRiojIDJCLikTMuYHIp84Qo86bkRWQtIXZudWazVGRtMlSkFWZyB7UiojIOJyebpjIkJHUiwiIzADN4IDMggTMxETNyAjMiojI4J7QiwiIwpmLvNmL9RXajVGchJ7ZuoCLwpmLvNmLzVXajNXZt9iKs46bj9Se4l6YlBXYydmLqwybp9yc5l6YzVWbuoCLytmLvNmL9RXajVGchJ7ZuoCLuNmLt36YukHdpNWZwFmcn9iKs46bj9idlRWe4l6YlBXYydmLqwyc59yc5l6YzVWbuoCLw3GduMXdpN6cl5mLqwSbvNmLzVXajNXZt9iKsAnauMXdpN6cl5mLqwicr9ybj9yc5l6YzVWbuoiI0IyctRkIsIycs36bUJXZw3GblZXZEJiOiEmTDJCLlVnc4pjIsZXRiwiIyEDO9gTM4gjM6kDO5UzMiojIklkIs4XXiQnchh6QhRXYEJCLiQXZlh6U4RnbhdkIsIibvlGdhJ7biFGbs36QiwiIJFkIsICdlVGaTRncvBXZSJCLiUGbiFGV43mdLBPI";

export default {
  name: 'DataValidation',
  components: { ValidationPopup },
  data() {
    let config = JSON.parse(JSON.stringify(GCDesigner.Spread.Sheets.Designer.DefaultConfig));
    let customOperation = {
      text: "自定义操作",
      id: "customOperation",
      buttonGroups: [{
        label: "数据校验",
        commandGroup: {
          commands: ["showPopup"]
        }
      }]
    }
    config.ribbon.push(customOperation)

    // 实现显示弹窗的命令
    let showPopup = {
      text: "数据校验规则",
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
          if (this.validationRules[cellRef]) {
            this.currentRuleData = this.validationRules[cellRef]
          } else {
            // Provide default with the active cell position pre-filled
            this.currentRuleData = {
              cellPosition: '=' + cellRef,
              ruleName: '',
              values: [''],
              conditions: [''],
              formula: '',
              message: '',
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
        height: "100%",
        width: "100%"
      },
      spread: null,
      validationRules: {},  // keyed by cell reference string like "Sheet1!A3"
      currentRuleData: null,  // data to pre-fill popup
    }
  },
  methods: {
    handleStartGuide() {
      startDataValidationGuide()
    },
    initDesigner(designer) {
      designer.setConfig(this.config)
      const spread = designer.getWorkbook()
      const sheet = spread.getActiveSheet()
      this.spread = markRaw(spread)
      sheet.setValue(0, 0, '数据校验 Demo')
      window.spread = spread
      designer.activeRibbonTab("customOperation")
      // 导入文件
      fetch(sjsUrl).then(res => res.blob()).then(blob => {
        spread.open(blob, () => {
          applySpreadFont(spread)
        })
      })
    },
    handleConfirm(formData) {
      console.log('确认数据校验规则：', formData)
      if (!this.spread) return

      const { cellPosition, values, conditions, formula, message } = formData

      // Save rule for later restoration
      let key = cellPosition
      if (key.startsWith('=')) key = key.substring(1)
      this.validationRules[key] = { ...formData, values: [...values], conditions: [...conditions] }
      const sheet = this.spread.getActiveSheet()

      // 1. Parse cellPosition to get row/col (e.g. "=Sheet1!A2" → {row:1, col:0})
      const target = this.parseCellReference(cellPosition)
      if (!target) return

      // 2. Build variable map: a → values[0] (without leading "="), b → values[1], etc.
      const varMap = {}
      values.forEach((val, i) => {
        const varName = String.fromCharCode(97 + i) // a, b, c, ...
        varMap[varName] = val.startsWith('=') ? val.substring(1) : val
      })

      // 3. Expand each condition: replace a,b,c... with cell refs, keep functions like abs()
      const expandedConditions = conditions.map(cond => {
        return this.expandCondition(cond, varMap)
      })

      // 4. Build final formula: replace 1,2,3... with expanded conditions, || → OR, && → AND
      const finalFormula = this.buildFinalFormula(formula, expandedConditions)
      // 5. Create formula validator and apply
      this.spread.options.highlightInvalidData = true
      console.log(finalFormula)
      const dv = GC.Spread.Sheets.DataValidation.createFormulaValidator(finalFormula)
      dv.showErrorMessage(true)
      dv.errorMessage(message || '数据校验未通过')
      dv.errorStyle(GC.Spread.Sheets.DataValidation.ErrorStyle.warning);
      dv.showInputMessage(true)
      dv.inputMessage(`规则: ${formData.ruleName || ''}`)
      sheet.setDataValidator(target.row, target.col, dv)
    },

    /**
     * Convert a zero-based column index to a column label, e.g. 0 → "A", 25 → "Z", 26 → "AA"
     */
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
     * Parse a cell reference like "=Sheet1!A2" or "=A2" into {row, col}
     */
    parseCellReference(ref) {
      if (!ref) return null
      let formula = ref.startsWith('=') ? ref.substring(1) : ref
      // Remove sheet name if present: "Sheet1!A2" → "A2"
      const bangIndex = formula.lastIndexOf('!')
      if (bangIndex >= 0) {
        formula = formula.substring(bangIndex + 1)
      }
      // Parse A1 notation: letters = column, digits = row
      const match = formula.match(/^([A-Z]+)(\d+)$/i)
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
     * Replace single-letter variables (a,b,c...) with their cell references,
     * preserving function names like abs, round, etc.
     */
    expandCondition(condition, varMap) {
      // Match single lowercase letters that are NOT part of a longer word (function names)
      return condition.replace(/\b([a-z])\b/g, (match, letter) => {
        if (varMap[letter] !== undefined) {
          return '(' + varMap[letter] + ')'
        }
        return match
      })
    },

    /**
     * Build the final SpreadJS formula from the user's formula and expanded conditions.
     * e.g. "1 || (2 && 3)" with conditions → "OR((cond1), AND((cond2), (cond3)))"
     */
    buildFinalFormula(formula, expandedConditions) {
      const orGroups = this.splitOperators(formula, '||')
      const orParts = orGroups.map(group => {
        group = this.stripOuterParens(group)
        const andGroups = this.splitOperators(group, '&&')
        const andParts = andGroups.map(item => {
          item = this.stripOuterParens(item)
          const idx = parseInt(item.trim(), 10) - 1
          if (idx >= 0 && idx < expandedConditions.length) {
            return '(' + expandedConditions[idx] + ')'
          }
          return item.trim()
        })
        if (andParts.length > 1) {
          return 'AND(' + andParts.join(',') + ')'
        }
        return andParts[0]
      })

      if (orParts.length > 1) {
        return 'OR(' + orParts.join(',') + ')'
      }
      return orParts[0]
    },

    /**
     * Strip matching outer parentheses from a string, e.g. "(2 && 3)" → "2 && 3"
     */
    stripOuterParens(str) {
      str = str.trim()
      while (str.startsWith('(') && str.endsWith(')')) {
        let depth = 0
        let matched = true
        for (let i = 0; i < str.length; i++) {
          if (str[i] === '(') depth++
          else if (str[i] === ')') depth--
          if (depth === 0 && i < str.length - 1) {
            matched = false
            break
          }
        }
        if (matched) {
          str = str.substring(1, str.length - 1).trim()
        } else {
          break
        }
      }
      return str
    },

    /**
     * Split a formula string by operator (|| or &&), respecting parentheses
     */
    splitOperators(str, operator) {
      const parts = []
      let depth = 0
      let current = ''
      let i = 0
      while (i < str.length) {
        if (str[i] === '(') depth++
        else if (str[i] === ')') depth--
        if (depth === 0 && str.substring(i, i + operator.length) === operator) {
          parts.push(current.trim())
          current = ''
          i += operator.length
          continue
        }
        current += str[i]
        i++
      }
      if (current.trim()) {
        parts.push(current.trim())
      }
      return parts
    },
  },
}
</script>

<style>
.show-popup-icon {
  background-image: url("../../assets/validation.svg");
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

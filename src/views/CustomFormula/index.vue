<template>
  <div class="demo-page">
    <div class="spread-container">
      <gc-spread-sheets-designer :styleInfo="styleInfo" @designerInitialized="initDesigner">
      </gc-spread-sheets-designer>
    </div>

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

export default {
  name: 'CustomFormula',
  data() {
    let config = JSON.parse(JSON.stringify(GCDesigner.Spread.Sheets.Designer.DefaultConfig));
    let customFileMenu = {
      text: "自定义操作",
      id: "customFileMenu",
      buttonGroups: [{
        label: "修约",
        commandGroup: {
          commands: ["showPopup"]
        }
      }]
    }
    config.ribbon.push(customFileMenu)

    // 实现显示弹窗的命令
    let showPopup = {
      text: "数据修约",
      commandName: "showPopup",
      iconClass: "show-popup-icon",
      bigButton: true,
      execute: () => {
        this.showPopup = true;
      }
    }
    if (!config.commandMap) {
      config.commandMap = {};
    }
    config.commandMap["showPopup"] = showPopup;
    return {
      config: config,
      styleInfo: {
        height: "100vh",
        width: "100vw"
      },
      spread: null,
      validationRules: {},  // keyed by cell reference string like "Sheet1!A3"
      currentRuleData: null,  // data to pre-fill popup
    }
  },
  methods: {
    initDesigner(designer) {
      designer.setConfig(this.config)
      const spread = designer.getWorkbook()
      const sheet = spread.getActiveSheet()
      this.spread = markRaw(spread)
      sheet.setValue(0, 0, '自定义公式修约 Demo')
      window.spread = spread
    },
  },
}
</script>

<style>
.show-popup-icon {
  background-image: url("../../assets/numerical-rounding.svg");
}
</style>

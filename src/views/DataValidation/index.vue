<template>
  <div class="demo-page">
    <div class="spread-container">
      <gc-spread-sheets-designer :styleInfo="styleInfo" @designerInitialized="initDesigner">
      </gc-spread-sheets-designer>
    </div>
    <ValidationPopup :visible="showPopup" :spread="spread" @close="showPopup = false" @confirm="handleConfirm" />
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

import ValidationPopup from './popup.vue'

export default {
  name: 'DataValidation',
  components: { ValidationPopup },
  data() {
    let config = JSON.parse(JSON.stringify(GCDesigner.Spread.Sheets.Designer.DefaultConfig));
    let customFileMenu = {
      text: "自定义操作",
      id: "customFileMenu",
      buttonGroups: [{
        label: "数据校验",
        commandGroup: {
          commands: ["showPopup"]
        }
      }]
    }
    config.ribbon.push(customFileMenu)

    // 实现显示弹窗的命令
    let showPopup = {
      text: "数据校验规则",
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
      showPopup: false,
      config: config,
      styleInfo: {
        height: "100vh",
        width: "100vw"
      },
      spread: null
    }
  },
  methods: {
    initDesigner(designer) {
      designer.setConfig(this.config)
      const spread = designer.getWorkbook()
      const sheet = spread.getActiveSheet()
      this.spread = markRaw(spread)
      sheet.setValue(0, 0, '数据校验 Demo')
    },
    handleConfirm(formData) {
      console.log('确认数据校验规则：', formData)
    },
  },
}
</script>

<style>
.show-popup-icon {
  background-image: url("../../assets/validation.svg");
}
</style>

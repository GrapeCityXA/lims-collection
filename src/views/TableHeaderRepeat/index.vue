<template>
  <div class="table-header-repeat-page">
    <aside class="side-panel">
      <section class="panel-section">
        <h1></h1>
        <p>
          选中表格标题行所在行或单元格后右键，可把当前选中行设置为表格标题行。元数据写入当前 sheet tag，
          具体行范围写入自定义名称，方便插入/删除行后自动跟随。
        </p>
      </section>

      <section class="panel-section">
        <h2>操作</h2>
        <div class="setDataSource">
          <button @click="bindLongData">setDataSource：长数据</button>
          <button @click="bindShortData">setDataSource：短数据</button>
        </div>
        <button  class="primary genRepeatedHeaders" @click="refreshRepeatedHeaders">生成分页重复表格标题行</button>
        <button class="primary printPreview" @click="printPreview">打印当前预览</button>
      </section>

      <section class="panel-section">
        <div class="pageBox">
          <div class="page-summary">{{ pageSummary }}</div>
          <div class="page-detail">{{ pageDetail }}</div>
        </div>
        <h2 class="toggle-title" @click="tagPreviewCollapsed = !tagPreviewCollapsed">
          <span class="caret" :class="{ expanded: !tagPreviewCollapsed }">&#9654;</span>
          当前 sheet tag
        </h2>
        <pre v-show="!tagPreviewCollapsed">{{ tagPreview }}</pre>
      </section>

      <section class="panel-section">
        <h2>已设置表头</h2>
        <div v-if="headers.length === 0" class="empty">暂无表格标题行</div>
        <div v-for="header in headers" :key="header.id" class="header-card">
          <div>
            <strong>{{ header.name }}</strong>
            <span>{{ header.rangeText }}</span>
          </div>
          <button class="danger" @click="removeHeader(header.id)">删除</button>
        </div>
      </section>
    </aside>

    <main class="designer-shell">
      <div ref="designerHost" class="designer-host" :style="styleInfo"></div>
    </main>
    <button class="guide-float-btn" @click="handleStartGuide">使用引导</button>
    <GithubLink path="src/views/TableHeaderRepeat" />
  </div>
</template>

<script>
import "@grapecity-software/spread-sheets/styles/gc.spread.sheets.excel2013white.css";
import "@grapecity-software/spread-sheets-designer/styles/gc.spread.sheets.designer.light.min.css";
import * as GC from "@grapecity-software/spread-sheets";
import "@grapecity-software/spread-sheets-print";
import "@grapecity-software/spread-sheets-pdf";
import "@grapecity-software/spread-sheets-shapes";
import "@grapecity-software/spread-sheets-io";
import "@grapecity-software/spread-sheets-resources-zh";
import "@grapecity-software/spread-sheets-designer-resources-cn";
import * as GCDesigner from "@grapecity-software/spread-sheets-designer";
import { markRaw } from "vue";
import { startTableHeaderRepeatGuide } from "../../guide";
import { applySpreadFont } from "../../utils/spreadFont";
GC.Spread.Common.CultureManager.culture("zh-cn")
//Please provide valid license key.
GC.Spread.Sheets.LicenseKey = "GrapeCity-Internal-Use-Only,E562651991126827#B1swIZzxWYmpjIyNHZisnOiwmbBJye0ICRiwiI34TUNZTd596K6tiWGJWeuNVQ4oEOlFWN0l5R9UHTQFERoVUM7kGanZWZzlzd0pkUtpUW6EjYxp5QsxUWh54TPl6UCl4NrQ5Sud5Z9dnQE9GWkRDeTJ4bwMkZCd5dkBlNpZFdv2kb7EVc9NHcwxEZIJVaS94UoNGc0pEZQJ7MMd5UWdWYOZGRnxkZWlTUm56bBBzTZRjd0JlSOdVR9dnWqlGN8tUT8QUUFhEU4tUZQlXSxlmYxlmczo6K03yVxNnMPZFMyUmeCdVezBFUvgGOOBjbFd6RyFHVHVncFJTQ4I5R6VXVmNEZmRzT8k4NZFGasdHUrImeY9GV6VWVSxmY7ZHeGh5ak56dkJ7KhZXYUFXVUJjZkdWe8IlcpVmS0VzLqZnSLVnbTlkZQZjM9MTYZdTSuFUaqBHTyJjQyolNNdTQpFjZC9kdGJGaBVncwcGcNx6NldkTkxkI0IyUiwiI7UTM7UzQ9YjI0ICSiwSN6kjNzgTMxgTM0IicfJye=#Qf35VfiEzQRdlI0IyQiwiI9EjL6BSKONEKTpEIkFWZyB7UiojIOJyebpjIkJHUiwiI6EDOzIDMggTMxETNyAjMiojI4J7QiwiIwpmLzVXajNXZt9iKs2WauMXdpN6cl5mLqwCcq9ybj9Se4l6YlBXYydmLqwicr9ybj9yc5l6YzVWbuoCLt36YuMXdpN6cl5mLqwibj9SbvNmL9RXajVGchJ7ZuoCLt36YuYXZklHdpNWZwFmcn9iKsA7b49yc5l6YzVWbuoCLt36YukHdpNWZwFmcn9iKsMXduMXdpN6cl5mLqwCcq9ybj9yc5l6YzVWbuoCLytmLvNmL9RXajVGchJ7ZuoiI0IyctRkIsIycs36bUJXZw3GblZXZEJiOiEmTDJCLlVnc4pjIsZXRiwiI7IDO6ITMxkTOxUjNyYTNiojIklkIs4XXiQnchh6QhRXYEJCLi86bpRXYy3mYhxGbvNkIsISSBJCLiQXZlh6U4RnbhdkIsICdlVGaTRncvBXZSJCLiUGbiFGV43mdpBlIbpjIMxNZ";
GC.Spread.Sheets.Designer.LicenseKey = "GrapeCity-Internal-Use-Only,E355896284189812#B1JpBInxmZiwSZzxWYmpjIyNHZisnOiwmbBJye0ICRiwiI34zZpZzZrYGS0VzMVp5TEd5dJx4LMhXbzEFV8gWNRJ7dSJTMxRHRK3SbtdWUtlXUhx6cSd7K6hDUlVkSEBjSoh4KwEje8E7NiFneR3WSxcmYT3iSIZDcHljZMdWRr2EO0tWOxkjTUlHdjN4UKd4T5N5dLNkZlVzR6AnYEFzLu5WM6R5cBJzbVNTbytkW5QTRQdXan3ibp3UUFBneadHcIx6c5lGZtZ7M6hGaCN7YLlVO4wWUDZnZZdWbNpENrFXO4RzKpRkV8EVWB5WSxRnc4tEZvNDS7hDbJpHd4old7pFS4hzRll7b9dzMTtGaKhUOkxmZN5ESXZWehNkR7clNzomTnBja0FlZzRmYw3kb0JUcVpGaoNXQYF7M8FnaNp6Mj3CVOJWe8dndvVTZnxmTyVGZSVjVi9USrcXd5llMGZkZCVFRzNzSRp7VMh4ZjhUNzNjWJxmdYNkI0IyUiwiI5YkRyczMxQjI0ICSiwCM9MDM4kzN8ETM0IicfJye35XX3JySUljRiojIDJCLikTMuYHIp84Qo86bkRWQtIXZudWazVGRtMlSkFWZyB7UiojIOJyebpjIkJHUiwiIzADN4IDMggTMxETNyAjMiojI4J7QiwiIwpmLvNmL9RXajVGchJ7ZuoCLwpmLvNmLzVXajNXZt9iKs46bj9Se4l6YlBXYydmLqwybp9yc5l6YzVWbuoCLytmLvNmL9RXajVGchJ7ZuoCLuNmLt36YukHdpNWZwFmcn9iKs46bj9idlRWe4l6YlBXYydmLqwyc59yc5l6YzVWbuoCLw3GduMXdpN6cl5mLqwSbvNmLzVXajNXZt9iKsAnauMXdpN6cl5mLqwicr9ybj9yc5l6YzVWbuoiI0IyctRkIsIycs36bUJXZw3GblZXZEJiOiEmTDJCLlVnc4pjIsZXRiwiIyEDO9gTM4gjM6kDO5UzMiojIklkIs4XXiQnchh6QhRXYEJCLiQXZlh6U4RnbhdkIsIibvlGdhJ7biFGbs36QiwiIJFkIsICdlVGaTRncvBXZSJCLiUGbiFGV43mdLBPI";

const TAG_KEY = "limsTableHeaderRepeat";
const HEADER_PREFIX = "lims_table_header_";
const REPEATED_TAG = "__lims_repeated_header__";
const MARKER_COL = 0;
const FAKE_HEADER_START_ROW = 16;
const FAKE_HEADER_ROW_COUNT = 3;
const TABLE_START_ROW = FAKE_HEADER_START_ROW + FAKE_HEADER_ROW_COUNT;
const TABLE_START_COL = 1;
const TABLE_COL_COUNT = 6;
const DATA_PATH = "sampleItems";

function makeConfig(vm) {
  const config = JSON.parse(JSON.stringify(GCDesigner.Spread.Sheets.Designer.DefaultConfig));

  const setHeaderCommand = {
    text: "设置为表格标题行",
    commandName: "setTableHeaderRows",
    visibleContext: "(ClickRowHeader || ClickViewport) && !AllowInsertCopiedCutCells",
    execute: () => vm.setSelectedRowsAsHeader(),
  };

  const clearHeaderCommand = {
    text: "取消表格标题行",
    commandName: "clearTableHeaderRows",
    visibleContext: "(ClickRowHeader || ClickViewport) && !AllowInsertCopiedCutCells",
    execute: () => vm.clearHeaderAtSelection(),
  };

  config.contextMenu.unshift("clearTableHeaderRows");
  config.contextMenu.unshift("setTableHeaderRows");
  config.commandMap = {
    ...(config.commandMap || {}),
    setTableHeaderRows: setHeaderCommand,
    clearTableHeaderRows: clearHeaderCommand,
  };

  return config;
}

export default {
  name: "TableHeaderRepeat",
  data() {
    return {
      config: makeConfig(this),
      styleInfo: {
        height: "100%",
        width: "100%",
      },
      designer: null,
      spread: null,
      headers: [],
      tagPreview: "{}",
      tagPreviewCollapsed: true,
      pageSummary: "分页：-",
      pageDetail: "",
      dataMode: "long",
      initialized: false,
    };
  },
  mounted() {
    this.$nextTick(() => {
      const designer = new GCDesigner.Spread.Sheets.Designer.Designer(this.$refs.designerHost, this.config);
      this.initDesigner(designer);
    });
  },
  beforeUnmount() {
    if (this.designer && typeof this.designer.destroy === "function") {
      this.designer.destroy();
    }
  },
  methods: {
    handleStartGuide() {
      startTableHeaderRepeatGuide();
    },
    initDesigner(designer) {
      if (this.initialized || !designer) return;
      this.initialized = true;
      this.designer = markRaw(designer);
      this.spread = markRaw(designer.getWorkbook());
      window.spread = this.spread;

      this.initReportTemplate();
      this.bindLongData();
      this.bindSheetEvents();
      applySpreadFont(this.spread);
      this.syncPanel();
    },

    bindSheetEvents() {
      this.spread.bind(GC.Spread.Sheets.Events.ActiveSheetChanged, () => {
        this.syncPanel();
      });
      this.spread.bind(GC.Spread.Sheets.Events.RowChanged, () => {
        this.cleanupMissingHeaders();
        this.renderHeaderMarkers();
        this.syncPanel();
      });
    },

    initReportTemplate() {
      const sheet = this.spread.getActiveSheet();
      this.spread.suspendPaint();
      sheet.suspendPaint();

      sheet.name("xxxx报告");
      sheet.setRowCount(95);
      sheet.setColumnCount(9);
      sheet.defaults.rowHeight = 28;
      sheet.defaults.colWidth = 92;
      sheet.setColumnWidth(0, 48);
      sheet.setColumnWidth(0, 80, GC.Spread.Sheets.SheetArea.rowHeader)
      for (let col = 1; col <= 6; col += 1) {
        sheet.setColumnWidth(col, col === 2 ? 168 : 102);
      }

      this.buildReportHeader(sheet);
      this.buildFakeTableHeader(sheet);
      this.buildBoundTable(sheet);
      this.configurePrint(sheet);
      this.ensureDefaultTableHeader(sheet);

      sheet.resumePaint();
      this.spread.resumePaint();
    },

    buildReportHeader(sheet) {
      sheet.addSpan(0, 1, 1, 6);
      sheet.setValue(0, 1, "xxxx报告");
      sheet.setRowHeight(0, 36);
      sheet.setRowHeight(1, 12);
      sheet.setRowHeight(5, 24);
      sheet.setRowHeight(6, 24);
      sheet.setRowHeight(7, 24);
      sheet.setRowHeight(9, 28);
      sheet.addSpan(5, 1, 1, 6);
      sheet.addSpan(9, 1, 1, 6);

      sheet.getCell(0, 1).font("bold 24px Microsoft YaHei").hAlign(GC.Spread.Sheets.HorizontalAlign.center);
      sheet.setValue(5, 1, "样品与检测过程信息");
      sheet.getCell(5, 1)
        .font("bold 13px Microsoft YaHei")
        .foreColor("#0f766e")
        .backColor("#d9f1ec")
        .hAlign(GC.Spread.Sheets.HorizontalAlign.center);

      const info = [
        ["报告编号", "[reportNo]", "客户名称", "[customer.name]", "样品名称", "[sample.name]"],
        ["委托单位", "[customer.company]", "检测日期", "[testDate]", "环境条件", "[environment]"],
      ];
      sheet.setArray(2, 1, info);
      sheet.setArray(6, 1, [
        ["样品编号", "[sample.code]", "样品状态", "[sample.status]", "收样日期", "[sample.receivedDate]"],
        ["检验依据", "[standard]", "检测地点", "[lab.name]", "项目负责人", "[owner]"],
      ]);
      sheet.getRange(2, 1, 2, 6).setBorder(
        new GC.Spread.Sheets.LineBorder("#a6b0bd", GC.Spread.Sheets.LineStyle.thin),
        { all: true },
      );
      sheet.getRange(6, 1, 2, 6).setBorder(
        new GC.Spread.Sheets.LineBorder("#a6b0bd", GC.Spread.Sheets.LineStyle.thin),
        { all: true },
      );
      sheet.getRange(2, 1, 2, 6).font("12px Microsoft YaHei");
      sheet.getRange(6, 1, 2, 6).font("12px Microsoft YaHei");
      sheet.getRange(2, 1, 2, 1).backColor("#edf2f7");
      sheet.getRange(2, 3, 2, 1).backColor("#edf2f7");
      sheet.getRange(2, 5, 2, 1).backColor("#edf2f7");
      sheet.getRange(6, 1, 2, 1).backColor("#edf2f7");
      sheet.getRange(6, 3, 2, 1).backColor("#edf2f7");
      sheet.getRange(6, 5, 2, 1).backColor("#edf2f7");

      sheet.setValue(9, 1, "检测结果明细");
      sheet.getCell(9, 1)
        .font("bold 16px Microsoft YaHei")
        .foreColor("#0f172a")
        .backColor("#e8f4ef")
        .hAlign(GC.Spread.Sheets.HorizontalAlign.center);
    },

    buildFakeTableHeader(sheet) {
      const border = new GC.Spread.Sheets.LineBorder("#64748b", GC.Spread.Sheets.LineStyle.thin);
      const groupRow = FAKE_HEADER_START_ROW;
      const subRow = FAKE_HEADER_START_ROW + 1;
      const fieldRow = FAKE_HEADER_START_ROW + 2;

      sheet.setRowHeight(groupRow, 28);
      sheet.setRowHeight(subRow, 24);
      sheet.setRowHeight(fieldRow, 26);

      sheet.addSpan(groupRow, 1, 1, 3);
      sheet.addSpan(groupRow, 4, 1, 3);
      sheet.addSpan(subRow, 1, 1, 1);
      sheet.addSpan(subRow, 2, 1, 2);
      sheet.addSpan(subRow, 4, 1, 2);
      sheet.addSpan(subRow, 6, 1, 1);

      sheet.setArray(groupRow, 1, [["样品检测项目", null, null, "检测结果与判定", null, null]]);
      sheet.setArray(subRow, 1, [["序号", "项目与方法", null, "结果信息", null, "结论"]]);
      sheet.setArray(fieldRow, 1, [["序号", "检测项目", "检测方法", "结果", "单位", "判定"]]);

      sheet.getRange(groupRow, 1, FAKE_HEADER_ROW_COUNT, TABLE_COL_COUNT).setBorder(border, { all: true });
      sheet.getRange(groupRow, 1, FAKE_HEADER_ROW_COUNT, TABLE_COL_COUNT)
        .font("bold 12px Microsoft YaHei")
        .hAlign(GC.Spread.Sheets.HorizontalAlign.center)
        .vAlign(GC.Spread.Sheets.VerticalAlign.center);
      sheet.getRange(groupRow, 1, 1, TABLE_COL_COUNT).backColor("#0f766e").foreColor("#ffffff");
      sheet.getRange(subRow, 1, 1, TABLE_COL_COUNT).backColor("#bfe7dd").foreColor("#0f172a");
      sheet.getRange(fieldRow, 1, 1, TABLE_COL_COUNT).backColor("#e7f5f1").foreColor("#0f172a");
    },

    buildBoundTable(sheet) {
      const table = sheet.tables.add(
        "ResultTable",
        TABLE_START_ROW,
        TABLE_START_COL,
        4,
        TABLE_COL_COUNT,
        GC.Spread.Sheets.Tables.TableThemes.medium4,
      );
      table.autoGenerateColumns(false);
      table.showHeader(false);
      table.showFooter(false);

      const columns = [
        ["index", "序号"],
        ["item", "检测项目"],
        ["method", "检测方法"],
        ["result", "结果"],
        ["unit", "单位"],
        ["conclusion", "判定"],
      ].map(([field, name], index) => {
        const column = new GC.Spread.Sheets.Tables.TableColumn(index + 1);
        column.dataField(field);
        column.name(name);
        return column;
      });

      table.bindColumns(columns);
      table.bindingPath(DATA_PATH);

      const border = new GC.Spread.Sheets.LineBorder("#8792a2", GC.Spread.Sheets.LineStyle.thin);
      sheet.getRange(TABLE_START_ROW, TABLE_START_COL, 4, TABLE_COL_COUNT).setBorder(border, { all: true });
    },

    configurePrint(sheet) {
      const printInfo = sheet.printInfo();
      printInfo.rowStart(0);
      printInfo.rowEnd(92);
      printInfo.columnStart(1);
      printInfo.columnEnd(6);
      printInfo.paperSize(new GC.Spread.Sheets.Print.PaperSize(827, 1169));
      printInfo.margin({ top: 40, bottom: 40, left: 30, right: 30, header: 10, footer: 20 });
      printInfo.fitPagesWide(1);
      printInfo.fitPagesTall(0);
      printInfo.showGridLine(false);
      printInfo.showRowHeader(GC.Spread.Sheets.Print.PrintVisibilityType.hide);
      printInfo.showColumnHeader(GC.Spread.Sheets.Print.PrintVisibilityType.hide);
      sheet.printInfo(printInfo);
      sheet.isPrintLineVisible(true);
    },

    bindLongData() {
      this.dataMode = "long";
      this.applyDataSource(this.createReportData(62));
    },

    bindShortData() {
      this.dataMode = "short";
      this.applyDataSource(this.createReportData(18));
    },

    applyDataSource(data) {
      if (!this.spread) return;
      const sheet = this.spread.getActiveSheet();
      this.clearRepeatedHeaderRows(sheet);
      sheet.setDataSource(new GC.Spread.Sheets.Bindings.CellBindingSource(data));
      this.ensureDefaultTableHeader(sheet);
      this.adjustPrintRange(sheet);
      this.renderHeaderMarkers(sheet);
      this.syncPanel();
    },

    adjustPrintRange(sheet) {
      const table = sheet.tables.findByName("ResultTable");
      if (!table) return;
      const tableRange = table.range();
      const printEndRow = tableRange.row + tableRange.rowCount + 8;
      if (sheet.getRowCount() <= printEndRow) {
        sheet.setRowCount(printEndRow + 1);
      }
      sheet.printInfo().rowEnd(printEndRow);
    },

    createReportData(count) {
      const items = Array.from({ length: count }, (_, i) => ({
        index: i + 1,
        item: ["外观检查", "pH值", "含量测定", "微生物限度", "重金属", "稳定性"][i % 6],
        method: `SOP-${String((i % 12) + 1).padStart(3, "0")}`,
        result: (98 + (i % 9) * 0.13).toFixed(2),
        unit: i % 3 === 0 ? "mg/L" : "%",
        conclusion: i % 11 === 0 ? "复核" : "合格",
      }));

      return {
        reportNo: `LIMS-${this.dataMode === "long" ? "LONG" : "SHORT"}-20260617`,
        customer: { name: "华东实验室", company: "xxxx检测认证有限公司" },
        sample: { name: "环境水样", code: "S-20260617-001", status: "已接收 / 待复核", receivedDate: "2026-06-16" },
        standard: "GB/T 5750-2023；企业方法 Q/LIMS-08",
        lab: { name: "理化检测一室" },
        owner: "张工",
        testDate: "2026-06-17",
        environment: "23C / 45%RH",
        sampleItems: items,
      };
    },

    ensureDefaultTableHeader(sheet) {
      const name = `${HEADER_PREFIX}default_fake_result_header`;
      const exists = sheet.getCustomName(name);
      if (!exists) {
        const range = new GC.Spread.Sheets.Range(
          FAKE_HEADER_START_ROW,
          0,
          FAKE_HEADER_ROW_COUNT,
          sheet.getColumnCount(),
        );
        const formula = GC.Spread.Sheets.CalcEngine.rangeToFormula(
          range,
          0,
          0,
          GC.Spread.Sheets.CalcEngine.RangeReferenceRelative.allAbsolute,
        );
        sheet.addCustomName(name, formula, 0, 0, "LIMS default fake table header", true);
      }

      const metadata = this.getMetadata(sheet);
      const hasDefaultHeader = metadata.headers.some((item) => item.id === name);
      if (!hasDefaultHeader) {
        metadata.headers.unshift({
          id: name,
          name: "检测结果假表头",
          nameRef: name,
          createdAt: new Date().toISOString(),
          builtIn: true,
        });
        this.setMetadata(sheet, metadata);
      }
    },

    getSelectionRowRange(sheet) {
      const selection = sheet.getSelections()[0];
      const activeRow = sheet.getActiveRowIndex();
      const row = selection && selection.row >= 0 ? selection.row : activeRow;
      const rowCount = selection && selection.row >= 0 ? Math.max(selection.rowCount, 1) : 1;
      if (row < 0) return null;
      return { row, rowCount };
    },

    setSelectedRowsAsHeader() {
      const sheet = this.spread.getActiveSheet();
      const rowRange = this.getSelectionRowRange(sheet);
      if (!rowRange) return;

      const { row, rowCount } = rowRange;
      const range = new GC.Spread.Sheets.Range(row, 0, rowCount, sheet.getColumnCount());
      const name = `${HEADER_PREFIX}${Date.now()}`;
      const formula = GC.Spread.Sheets.CalcEngine.rangeToFormula(
        range,
        0,
        0,
        GC.Spread.Sheets.CalcEngine.RangeReferenceRelative.allAbsolute,
      );

      sheet.addCustomName(name, formula, 0, 0, "LIMS table header range", true);

      const metadata = this.getMetadata(sheet);
      metadata.headers.push({
        id: name,
        name: `Table Header ${metadata.headers.length + 1}`,
        nameRef: name,
        createdAt: new Date().toISOString(),
      });
      this.setMetadata(sheet, metadata);
      this.renderHeaderMarkers(sheet);
      this.syncPanel();
    },

    clearHeaderAtSelection() {
      const sheet = this.spread.getActiveSheet();
      const rowRange = this.getSelectionRowRange(sheet);
      if (!rowRange) return;

      const startRow = rowRange.row;
      const endRow = startRow + rowRange.rowCount - 1;
      const matched = this.getResolvedHeaders(sheet).filter((header) => {
        const headerStart = header.range.row;
        const headerEnd = header.range.row + header.range.rowCount - 1;
        return startRow <= headerEnd && endRow >= headerStart;
      });
      matched.forEach((header) => this.removeHeader(header.id));
    },

    removeHeader(id) {
      const sheet = this.spread.getActiveSheet();
      const metadata = this.getMetadata(sheet);
      const target = metadata.headers.find((item) => item.id === id);
      if (target) {
        try {
          sheet.removeCustomName(target.nameRef);
        } catch (e) {
          console.warn("remove custom name failed", e);
        }
      }
      metadata.headers = metadata.headers.filter((item) => item.id !== id);
      this.setMetadata(sheet, metadata);
      this.clearHeaderMarkers(sheet);
      this.renderHeaderMarkers(sheet);
      this.syncPanel();
    },

    refreshRepeatedHeaders() {
      const sourceSheet = this.spread.getActiveSheet();
      this.clearRepeatedHeaderRows(sourceSheet);
      this.insertRepeatedHeaders(sourceSheet);
      this.renderHeaderMarkers(sourceSheet);
      this.syncPanel();
    },

    printPreview() {
      this.refreshRepeatedHeaders();
      this.spread.print(this.spread.getActiveSheetIndex());
    },

    insertRepeatedHeaders(sheet) {
      const headers = this.getResolvedHeaders(sheet)
        .filter((header) => header.range.rowCount > 0)
        .sort((a, b) => a.range.row - b.range.row);

      if (headers.length === 0) return;

      let pageInfo = this.spread.pageInfo(this.spread.getActiveSheetIndex());
      let pageIndex = 1;

      this.spread.suspendPaint();
      sheet.suspendPaint();

      while (pageInfo.pages && pageIndex < pageInfo.pages.length) {
        const page = pageInfo.pages[pageIndex];
        const bestHeader = this.findHeaderForPage(headers, page);
        if (bestHeader) {
          this.insertHeaderCopy(sheet, bestHeader, page.row);
          pageInfo = this.spread.pageInfo(this.spread.getActiveSheetIndex());
        }
        pageIndex += 1;
      }

      sheet.resumePaint();
      this.spread.resumePaint();
    },

    findHeaderForPage(headers, page) {
      const pageStart = page.row;
      const pageEnd = page.row + page.rowCount - 1;

      const headerInsidePage = headers.find((header) => {
        const row = header.range.row;
        return row >= pageStart && row <= pageEnd;
      });
      if (headerInsidePage && headerInsidePage.range.row === pageStart) {
        return null;
      }

      const priorHeaders = headers.filter((header) => header.range.row < pageStart);
      return priorHeaders[priorHeaders.length - 1] || null;
    },

    insertHeaderCopy(sheet, header, targetRow) {
      const rowCount = header.range.rowCount;
      const columnCount = sheet.getColumnCount();

      sheet.addRows(targetRow, rowCount);
      sheet.setRowPageBreak(targetRow, false);

      for (let i = 0; i < rowCount; i += 1) {
        sheet.setRowHeight(targetRow + i, sheet.getRowHeight(header.range.row + i));
      }

      sheet.copyTo(
        header.range.row,
        0,
        targetRow,
        0,
        rowCount,
        columnCount,
        GC.Spread.Sheets.CopyToOptions.all,
      );

      for (let i = 0; i < rowCount; i += 1) {
        sheet.setTag(targetRow + i, MARKER_COL, REPEATED_TAG);
      }
    },

    clearRepeatedHeaderRows(sheet) {
      if (!sheet) return;
      this.spread.suspendPaint();
      sheet.suspendPaint();
      for (let row = sheet.getRowCount() - 1; row >= 0; row -= 1) {
        if (sheet.getTag(row, MARKER_COL) === REPEATED_TAG) {
          sheet.deleteRows(row, 1);
        }
      }
      sheet.resumePaint();
      this.spread.resumePaint();
    },

    renderHeaderMarkers(sheet = this.spread.getActiveSheet()) {
      this.clearHeaderMarkers(sheet);
      this.getResolvedHeaders(sheet).forEach((header, index) => {
        for (let row = header.range.row; row < header.range.row + header.range.rowCount; row += 1) {
          sheet.setValue(row, 0, index === 0 ? "表格标题行" : `表格标题行${index + 1}`, GC.Spread.Sheets.SheetArea.rowHeader);
          sheet.setTag(row, 0, header.id, GC.Spread.Sheets.SheetArea.rowHeader);
          sheet.getCell(row, 0, GC.Spread.Sheets.SheetArea.rowHeader)
            .backColor("#0f766e")
            .foreColor("#ffffff")
            .font("bold 11px Microsoft YaHei")
            .hAlign(GC.Spread.Sheets.HorizontalAlign.center);
        }
      });
      sheet.repaint();
    },

    clearHeaderMarkers(sheet) {
      for (let row = 0; row < sheet.getRowCount(); row += 1) {
        if (sheet.getTag(row, 0, GC.Spread.Sheets.SheetArea.rowHeader)) {
          sheet.setValue(row, 0, null, GC.Spread.Sheets.SheetArea.rowHeader);
          sheet.setTag(row, 0, null, GC.Spread.Sheets.SheetArea.rowHeader);
          sheet.getCell(row, 0, GC.Spread.Sheets.SheetArea.rowHeader)
            .backColor(undefined)
            .foreColor(undefined)
            .font(undefined);
        }
      }
    },

    cleanupMissingHeaders() {
      const sheet = this.spread.getActiveSheet();
      const metadata = this.getMetadata(sheet);
      const nextHeaders = metadata.headers.filter((item) => {
        return Boolean(sheet.getCustomName(item.nameRef));
      });
      if (nextHeaders.length !== metadata.headers.length) {
        this.setMetadata(sheet, { ...metadata, headers: nextHeaders });
      }
    },

    getResolvedHeaders(sheet) {
      const metadata = this.getMetadata(sheet);
      return metadata.headers
        .map((item) => {
          const nameInfo = sheet.getCustomName(item.nameRef);
          if (!nameInfo) return null;
          const range = this.expressionToRange(nameInfo);
          if (!range) return null;
          return {
            ...item,
            range,
            rangeText: GC.Spread.Sheets.CalcEngine.rangeToFormula(
              range,
              0,
              0,
              GC.Spread.Sheets.CalcEngine.RangeReferenceRelative.allAbsolute,
            ),
          };
        })
        .filter(Boolean);
    },

    expressionToRange(nameInfo) {
      const expression = nameInfo.getExpression();
      if (expression && typeof expression.getRange === "function") {
        return expression.getRange();
      }
      if (
        expression &&
        Number.isFinite(expression.row) &&
        Number.isFinite(expression.column) &&
        Number.isFinite(expression.endRow) &&
        Number.isFinite(expression.endColumn)
      ) {
        return new GC.Spread.Sheets.Range(
          expression.row,
          expression.column,
          expression.endRow - expression.row + 1,
          expression.endColumn - expression.column + 1,
        );
      }
      return null;
    },

    getMetadata(sheet) {
      const raw = sheet.tag();
      if (!raw) {
        return { key: TAG_KEY, version: 1, headers: [] };
      }
      try {
        const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
        if (parsed && parsed.key === TAG_KEY && Array.isArray(parsed.headers)) {
          return parsed;
        }
      } catch (e) {
        console.warn("invalid sheet tag", e);
      }
      return { key: TAG_KEY, version: 1, headers: [] };
    },

    setMetadata(sheet, metadata) {
      sheet.tag(JSON.stringify(metadata, null, 2));
    },

    syncPanel() {
      if (!this.spread) return;
      const sheet = this.spread.getActiveSheet();
      this.headers = this.getResolvedHeaders(sheet);
      this.tagPreview = sheet.tag() || "{}";
      const pages = this.spread.pageInfo(this.spread.getActiveSheetIndex()).pages || [];
      this.pageSummary = `分页：${pages.length} 页`;
      this.pageDetail = pages
        .map((page, index) => `${index + 1}: ${page.row + 1}-${page.row + page.rowCount}`)
        .join("；");
    },
  },
};
</script>

<style scoped>
.table-header-repeat-page {
  display: grid;
  grid-template-columns: 340px minmax(0, 1fr);
  height: 100%;
  background: #f4f6f8;
}

.side-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 18px;
  border-right: 1px solid #d8dee7;
  background: #ffffff;
  overflow: auto;
  max-height: 100%;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.side-panel::-webkit-scrollbar {
  display: none;
}

.panel-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.setDataSource {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

h1,
h2,
p {
  margin: 0;
}

h1 {
  font-size: 20px;
  color: #102033;
}

h2 {
  font-size: 14px;
  color: #203247;
}

p {
  font-size: 13px;
  line-height: 1.6;
  color: #526173;
}

button {
  height: 34px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #ffffff;
  color: #203247;
  font-size: 13px;
  cursor: pointer;
}

button:hover {
  background: #eef6ff;
  border-color: #8ebff0;
}

button.primary {
  background: #0f766e;
  border-color: #0f766e;
  color: #ffffff;
}

button.danger {
  width: 58px;
  color: #b42318;
  border-color: #f3b5af;
}

pre {
  min-height: 140px;
  max-height: 260px;
  overflow: auto;
  padding: 10px;
  border: 1px solid #d8dee7;
  border-radius: 6px;
  background: #f8fafc;
  color: #334155;
  font-size: 12px;
  white-space: pre-wrap;
}

.toggle-title {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  user-select: none;
}

.toggle-title:hover {
  color: #0f766e;
}

.caret {
  display: inline-block;
  font-size: 10px;
  color: #94a3b8;
  transition: transform 0.15s ease;
}

.caret.expanded {
  transform: rotate(90deg);
}

.empty {
  padding: 12px;
  border: 1px dashed #cbd5e1;
  border-radius: 6px;
  color: #64748b;
  font-size: 13px;
}

.page-summary {
  color: #0f766e;
  font-size: 13px;
  font-weight: 600;
}

.page-detail {
  color: #64748b;
  font-size: 12px;
  line-height: 1.6;
  margin-top: 6px;
  word-break: break-all;
}

.header-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px;
  border: 1px solid #d8dee7;
  border-radius: 6px;
  background: #f8fafc;
}

.header-card div {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 4px;
}

.header-card strong,
.header-card span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.header-card strong {
  color: #102033;
  font-size: 13px;
}

.header-card span {
  color: #64748b;
  font-size: 12px;
}

.designer-shell {
  min-width: 0;
  height: 100%;
}

.guide-float-btn {
  position: fixed;
  top: 16px;
  right: 16px;
  z-index: 9999;
  background: #ffffff;
  color: #0f766e;
  border: 1px solid #0f766e;
  border-radius: 6px;
  padding: 6px 16px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 2px 8px rgba(15, 118, 110, 0.15);
}

.guide-float-btn:hover {
  background: #e6f4f1;
  box-shadow: 0 4px 12px rgba(15, 118, 110, 0.3);
}
</style>

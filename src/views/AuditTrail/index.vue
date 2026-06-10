<template>
  <div class="demo-page">
    <div class="spread-container">
      <gc-spread-sheets-designer :styleInfo="styleInfo" @designerInitialized="initDesigner">
      </gc-spread-sheets-designer>
    </div>
    <!-- Current user badge + dropdown -->
    <div class="user-badge" v-if="spread" @click.stop="userDropdownVisible = !userDropdownVisible">
      <span class="user-avatar" :style="{ background: currentUserColor }">{{ currentUserName.charAt(0) }}</span>
      <span class="user-badge-name">{{ currentUserName }}</span>
      <svg class="dropdown-arrow" :class="{ open: userDropdownVisible }" viewBox="0 0 12 12" width="12" height="12"><path d="M3 5l3 3 3-3" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>
      <div class="user-dropdown" v-show="userDropdownVisible" @click.stop>
        <div class="dropdown-item" v-for="user in users" :key="user.id" :class="{ active: currentUserId === user.id }" @click="switchUser(user.id)">
          <span class="user-avatar small" :style="{ background: user.color }">{{ user.name.charAt(0) }}</span>
          <span class="dropdown-item-name">{{ user.name }}</span>
          <svg v-if="currentUserId === user.id" class="check-icon" viewBox="0 0 16 16" width="14" height="14"><path d="M4 8l3 3 5-5" stroke="#1976D2" stroke-width="2" fill="none"/></svg>
        </div>
      </div>
    </div>

    <transition name="sidebar-slide">
      <div class="audit-sidebar" v-show="sidebarVisible">
        <div class="sidebar-header">
          <h3>操作留痕</h3>
          <button class="close-btn" @click="sidebarVisible = false">&times;</button>
        </div>
        <div class="sidebar-body">
          <!-- Change records (newest first) -->
          <div class="record-item" v-for="(record, revIdx) in reversedRecords" :key="record.id" :class="{ active: revIdx === 0 }" @mouseenter="highlightRecord(record, historyRecords.length - 1 - revIdx)" @mouseleave="clearHighlight">
            <div class="record-header">
              <span class="version-badge">版本 {{ historyRecords.length - revIdx }}</span>
              <span class="record-time">{{ record.time }}</span>
            </div>
            <div class="record-user">
              <span class="record-user-avatar" :style="{ background: getUserColor(record.userId) }">{{ getUserName(record.userId).charAt(0) }}</span>
              <span class="record-user-name">{{ getUserName(record.userId) }}</span>
            </div>
            <div class="record-desc">{{ record.description }}</div>
            <div class="record-detail" v-if="record.detail">{{ record.detail }}</div>
            <span class="current-tag" v-if="revIdx === 0">当前</span>
            <button class="restore-btn" @click="restoreVersion(historyRecords.length - 1 - revIdx)" v-else>还原到此版本</button>
          </div>
          <!-- Initial version (at the bottom) -->
          <div class="record-item" :class="{ active: historyRecords.length === 0 }">
            <div class="record-header">
              <span class="version-badge">初始版本</span>
              <span class="record-time">{{ initialTime }}</span>
            </div>
            <div class="record-desc">文档初始状态</div>
            <span class="current-tag" v-if="historyRecords.length === 0">当前</span>
            <button class="restore-btn" @click="restoreVersion(-1)" v-else>还原到此版本</button>
          </div>
          <!-- Empty hint -->
          <div class="empty-hint" v-if="historyRecords.length === 0">
            <p>暂无操作记录</p>
            <p class="sub">编辑表格后，所有操作将被自动记录</p>
          </div>
        </div>
        <div class="sidebar-footer">
          共 {{ historyRecords.length }} 条操作记录
        </div>
      </div>
    </transition>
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
import "@grapecity-software/spread-sheets-collaboration-addon";
import "@grapecity-software/spread-sheets-formula-panel";
import "@grapecity-software/spread-sheets-io";
import "@grapecity-software/spread-sheets-resources-zh";
import "@grapecity-software/spread-sheets-designer-resources-cn";
import * as GCDesigner from "@grapecity-software/spread-sheets-designer";
import { markRaw } from "vue";
import sjsUrl from "./透视表.sjs?url";

// OpType 枚举值 → 中文名称映射
const OP_TYPE_NAMES = {
  1: '新增工作表', 2: '删除工作表', 3: '清空工作表', 4: '重排工作表',
  6: '切换活动工作表', 7: '设置工作簿选项',
  8: '添加命名样式', 9: '删除命名样式',
  12: '添加自定义主题', 13: '删除自定义主题', 14: '更新自定义主题',
  27: '重命名工作表',
  28: '修改单元格', 29: '设置自定义名称', 30: '设置Sheet范围名称',
  33: '插入行', 34: '删除行',
  35: '合并单元格', 36: '取消合并', 37: '更新合并',
  39: '插入列', 40: '删除列',
  41: '设置行数', 42: '设置列数',
  43: '设置冻结', 45: '调整行高列宽',
  46: '缩放', 47: '设置轴选项', 48: '设置工作表选项',
  101: '添加外部引用', 102: '更新外部引用',
  112: '更新排序状态',
  124: '更新筛选排序', 125: '更新筛选按钮', 126: '更新筛选范围', 128: '更新筛选数据',
  161: '添加批注', 162: '删除批注', 163: '更新批注',
  201: '添加形状', 202: '删除形状',
  204: '更新形状属性', 205: '更新形状公式', 206: '更新形状变换',
  251: '添加透视缓存', 253: '更新透视缓存',
  271: '添加透视表', 273: '更新透视表布局',
  275: '添加透视字段', 277: '更新透视表选项',
  301: '添加条件格式', 302: '更新条件格式', 303: '删除条件格式',
  311: '添加自动合并',
  321: '添加迷你图组', 323: '更新迷你图组', 331: '更新迷你图',
  351: '添加单元格状态',
  361: '添加数据验证', 362: '删除数据验证',
  371: '添加表格', 372: '删除表格',
  391: '添加切片器', 394: '添加透视切片器',
};

function getOpTypeName(type) {
  return OP_TYPE_NAMES[type] || `操作(${type})`;
}

function toColRef(col) {
  let s = '';
  let c = col;
  while (c >= 0) {
    s = String.fromCharCode(65 + (c % 26)) + s;
    c = Math.floor(c / 26) - 1;
  }
  return s;
}

function toCellRef(row, col) {
  return toColRef(col) + (row + 1);
}

function formatTime(date) {
  return date.toLocaleTimeString('zh-CN', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/**
 * 根据操作类型和 ops 列表，提取具体位置描述。
 * op 结构: { type, module, sheetId, target: { row, col, rowCount, colCount }, payload }
 * 返回如 "A1、B2、C3" 或 "第3-5行" 或 null。
 */
function getOpLocation(type, ops) {
  switch (type) {
    case 28: { // setRange — 修改单元格
      const cells = [];
      ops.forEach(op => {
        const t = op.target;
        if (t && t.row !== undefined && t.col !== undefined) {
          const ref = toCellRef(t.row, t.col);
          const val = op.payload && op.payload.rangeData && op.payload.rangeData.value;
          cells.push(val !== undefined && val !== null ? `${ref} → ${val}` : ref);
        }
      });
      if (cells.length === 0) return null;
      if (cells.length <= 6) return cells.join('、');
      return cells.slice(0, 6).join('、') + `等${cells.length}个`;
    }
    case 33: // 插入行
    case 34: { // 删除行
      const items = ops.map(op => {
        const t = op.target;
        if (!t || t.row === undefined) return null;
        const start = t.row + 1;
        const count = t.rowCount || 1;
        return count > 1 ? `第${start}-${start + count - 1}行` : `第${start}行`;
      }).filter(Boolean);
      return items.length > 0 ? items.join('、') : null;
    }
    case 39: // 插入列
    case 40: { // 删除列
      const items = ops.map(op => {
        const t = op.target;
        if (!t || t.col === undefined) return null;
        const count = t.colCount || 1;
        const start = toColRef(t.col);
        return count > 1 ? `${start}-${toColRef(t.col + count - 1)}列` : `${start}列`;
      }).filter(Boolean);
      return items.length > 0 ? items.join('、') : null;
    }
    case 35: // 合并单元格
    case 36: // 取消合并
    case 37: { // 更新合并
      const cells = [];
      ops.forEach(op => {
        const t = op.target;
        if (t && t.row !== undefined && t.col !== undefined) {
          cells.push(toCellRef(t.row, t.col));
        }
      });
      return cells.length > 0 ? cells.join('、') : null;
    }
    case 45: { // 调整行高列宽
      const items = [];
      ops.forEach(op => {
        const t = op.target;
        if (!t) return;
        if (t.row !== undefined) {
          items.push(`第${t.row + 1}行`);
        } else if (t.col !== undefined) {
          items.push(`${toColRef(t.col)}列`);
        }
      });
      return items.length > 0 ? items.join('、') : null;
    }
    case 43: { // 设置冻结
      const items = ops.map(op => {
        const t = op.target;
        if (!t) return null;
        const r = t.rowFrozenCount || t.frozenRowCount || 0;
        const c = t.colFrozenCount || t.frozenColCount || 0;
        if (r || c) return `冻结${r ? r + '行' : ''}${r && c ? '、' : ''}${c ? c + '列' : ''}`;
        return null;
      }).filter(Boolean);
      return items.length > 0 ? items.join('、') : null;
    }
    default:
      return null;
  }
}

/**
 * 生成带位置信息的变更集摘要。
 * 如："修改单元格 A1、B2；在第3行插入2行"
 */
function describeChangeSet(changeSet) {
  const ops = changeSet.ops || [];
  if (ops.length === 0) return '未知操作';

  // 按类型分组
  const groups = {};
  ops.forEach(op => {
    const t = op.type;
    if (!groups[t]) groups[t] = [];
    groups[t].push(op);
  });

  const parts = [];
  for (const [type, groupOps] of Object.entries(groups)) {
    const t = Number(type);
    const name = getOpTypeName(t);
    const loc = getOpLocation(t, groupOps);
    if (loc) {
      parts.push(`${name} ${loc}`);
    } else if (groupOps.length > 1) {
      parts.push(`${name} x${groupOps.length}`);
    } else {
      parts.push(name);
    }
  }

  return parts.join('；');
}

/**
 * 补充详细信息：每个操作的逐条说明。
 */
function getChangeDetail(changeSet) {
  const ops = changeSet.ops || [];
  if (ops.length <= 1) return '';

  const details = [];
  for (let i = 0; i < Math.min(ops.length, 8); i++) {
    const op = ops[i];
    const t = op.target || {};
    let d = getOpTypeName(op.type);
    if (t.row !== undefined && t.col !== undefined) {
      d += ' ' + toCellRef(t.row, t.col);
    } else if (t.row !== undefined) {
      d += ` 第${t.row + 1}行`;
    } else if (t.col !== undefined) {
      d += ` ${toColRef(t.col)}列`;
    }
    details.push(d);
  }
  let result = details.join('；');
  if (ops.length > 8) result += `；等共${ops.length}项操作`;
  else result += `；共${ops.length}项操作`;
  return result;
}

/**
 * 从 changeset 中提取受影响的单元格区域，用于悬浮高亮。
 * 返回 [{ row, col, rowCount, colCount }]，rowCount/colCount = -1 表示整行/整列。
 */
function getAffectedRanges(changeSet) {
  const ops = changeSet.ops || [];
  const ranges = [];

  ops.forEach(op => {
    const t = op.target;
    if (!t) return;

    switch (op.type) {
      case 28: // 修改单元格
        if (t.row !== undefined && t.col !== undefined) {
          ranges.push({
            row: t.row,
            col: t.col,
            rowCount: t.rowCount || 1,
            colCount: t.colCount || 1,
          });
        }
        break;
      case 33: // 插入行
      case 34: // 删除行
        if (t.row !== undefined) {
          ranges.push({
            row: t.row,
            col: 0,
            rowCount: t.rowCount || 1,
            colCount: -1,
          });
        }
        break;
      case 39: // 插入列
      case 40: // 删除列
        if (t.col !== undefined) {
          ranges.push({
            row: 0,
            col: t.col,
            rowCount: -1,
            colCount: t.colCount || 1,
          });
        }
        break;
      case 35: // 合并单元格
      case 36: // 取消合并
      case 37: // 更新合并
        if (t.row !== undefined && t.col !== undefined) {
          ranges.push({
            row: t.row,
            col: t.col,
            rowCount: t.rowCount || 1,
            colCount: t.colCount || 1,
          });
        }
        break;
      case 45: // 调整行高列宽
        if (t.row !== undefined) {
          ranges.push({ row: t.row, col: 0, rowCount: 1, colCount: -1 });
        } else if (t.col !== undefined) {
          ranges.push({ row: 0, col: t.col, rowCount: -1, colCount: 1 });
        }
        break;
    }
  });

  return ranges;
}

/**
 * 将受影响的区域坐标根据后续操作进行前向变换。
 * 处理插入行/列导致的坐标偏移，以及删除行/列导致的坐标失效。
 * 返回 null 表示该区域已被删除，不应高亮。
 */
function transformRangeAfterVersion(range, fromIndex, historyRecords) {
  let row = range.row;
  let col = range.col;
  // rowCount/colCount = -1 表示整行/整列，不受对应轴的插入/删除影响
  const hasRow = range.rowCount !== -1;
  const hasCol = range.colCount !== -1;

  for (let i = fromIndex + 1; i < historyRecords.length; i++) {
    const ops = (historyRecords[i].changeset && historyRecords[i].changeset.ops) || [];
    for (const op of ops) {
      const t = op.target;
      if (!t) continue;

      if (op.type === 33 && hasRow) { // 插入行
        if (t.row <= row) {
          row += (t.rowCount || 1);
        }
      }
      if (op.type === 34 && hasRow) { // 删除行
        const cnt = t.rowCount || 1;
        if (t.row + cnt <= row) {
          // 删除区域在目标行上方，目标行上移
          row -= cnt;
        } else if (t.row <= row && t.row + cnt > row) {
          // 目标行在删除范围内
          return null;
        }
      }
      if (op.type === 39 && hasCol) { // 插入列
        if (t.col <= col) {
          col += (t.colCount || 1);
        }
      }
      if (op.type === 40 && hasCol) { // 删除列
        const cnt = t.colCount || 1;
        if (t.col + cnt <= col) {
          col -= cnt;
        } else if (t.col <= col && t.col + cnt > col) {
          return null;
        }
      }
    }
  }

  return { row, col, rowCount: range.rowCount, colCount: range.colCount };
}

export default {
  name: 'AuditTrail',
  data() {
    let config = JSON.parse(JSON.stringify(GCDesigner.Spread.Sheets.Designer.DefaultConfig));
    let customFileMenu = {
      text: "自定义操作",
      id: "customFileMenu",
      buttonGroups: [{
        label: "操作留痕",
        commandGroup: {
          commands: ["showAuditPanel", "switchUser"]
        }
      }]
    };
    config.ribbon.push(customFileMenu);

    let showAuditPanel = {
      text: "历史版本",
      commandName: "showAuditPanel",
      iconClass: "show-popup-icon",
      bigButton: true,
      execute: () => {
        this.sidebarVisible = !this.sidebarVisible;
        console.log(this.historyRecords);
      }
    };
    let showSwitchUser = {
      text: "切换用户",
      commandName: "switchUser",
      iconClass: "switch-user-icon",
      bigButton: true,
      execute: () => {
        // 在这里显示切换用户的弹框
      }
    };
    if (!config.commandMap) {
      config.commandMap = {};
    }
    config.commandMap["showAuditPanel"] = showAuditPanel;
    config.commandMap["switchUser"] = showSwitchUser;

    const users = [
      { id: 'user-zhangsan', name: '张三', color: '#5B8FF9' },
      { id: 'user-lisi', name: '李四', color: '#61DDAA' },
      { id: 'user-wangwu', name: '王五', color: '#F6BD16' },
    ];

    // 配置 UserManager
    GC.Spread.Common.UserManager.configure({
      get: async (userId) => {
        if (userId === undefined) return;
        return users.find(u => u.id === userId);
      },
      search: async (query) => {
        return users.filter(u => u.name.includes(query) || u.id.includes(query));
      },
    });
    // 设置默认当前用户
    GC.Spread.Common.UserManager.current(users[0].id);

    return {
      config,
      styleInfo: {
        height: "100vh",
        width: "100vw",
      },
      spread: null,
      sidebarVisible: false,
      historyRecords: [],
      isRestoring: false,
      initialSnapshot: null,
      initialTime: '',
      recordIdCounter: 0,
      savedHighlights: [],
      isHighlighting: false,
      users,
      currentUserId: users[0].id,
      userDropdownVisible: false,
    };
  },
  computed: {
    reversedRecords() {
      return [...this.historyRecords].reverse();
    },
    currentUserName() {
      const user = this.users.find(u => u.id === this.currentUserId);
      return user ? user.name : '未知用户';
    },
    currentUserColor() {
      const user = this.users.find(u => u.id === this.currentUserId);
      return user ? user.color : '#999';
    },
  },
  methods: {
    switchUser(userId) {
      GC.Spread.Common.UserManager.current(userId);
      this.currentUserId = userId;
      this.userDropdownVisible = false;
    },

    closeUserDropdown() {
      this.userDropdownVisible = false;
    },

    getUserName(userId) {
      const user = this.users.find(u => u.id === userId);
      return user ? user.name : '未知用户';
    },

    getUserColor(userId) {
      const user = this.users.find(u => u.id === userId);
      return user ? user.color : '#999';
    },

    initDesigner(designer) {
      designer.setConfig(this.config);
      const spread = designer.getWorkbook();
      this.spread = markRaw(spread);

      // 点击外部关闭用户下拉菜单
      document.addEventListener('click', this.closeUserDropdown);

      fetch(sjsUrl).then(res => {
        return res.blob()
      }).then(blob => {
        this.spread.open(blob, () => {
          // 设置示例数据
          // const sheet = spread.getActiveSheet();
          // sheet.suspendPaint();
          // sheet.setColumnCount(6);
          // sheet.setRowCount(8);

          // // 表头
          // const headers = ['样品编号', '检测项目', '检测结果', '单位', '检测人', '检测日期'];
          // headers.forEach((h, i) => sheet.setValue(0, i, h));

          // // 示例 LIMS 数据
          // const rows = [
          //   ['S001', 'pH值', '7.2', '—', '张三', '2024-01-15'],
          //   ['S002', '温度', '25.3', '°C', '李四', '2024-01-15'],
          //   ['S003', '湿度', '65.0', '%', '王五', '2024-01-16'],
          //   ['S004', '电导率', '1.25', 'mS/cm', '张三', '2024-01-16'],
          //   ['S005', '溶解氧', '8.1', 'mg/L', '李四', '2024-01-17'],
          // ];
          // rows.forEach((row, r) => {
          //   row.forEach((val, c) => sheet.setValue(r + 1, c, val));
          // });
          // sheet.resumePaint();

          // 初始化快照（在设置完示例数据之后）
          this.initialSnapshot = spread.collaboration.toSnapshot();
          this.initialTime = formatTime(new Date());

          // 监听变更集
          spread.collaboration.onChangeSet((changeSet) => {
            console.log(changeSet);
            // 更新左上角位置，没必要记录
            if(changeSet.ops[0].type == 54 || changeSet.ops[0].type == 68) {
              return
            }
            if (this.isRestoring || this.isHighlighting) return;

            this.historyRecords.push({
              id: ++this.recordIdCounter,
              time: formatTime(new Date()),
              userId: GC.Spread.Common.UserManager.current(),
              description: describeChangeSet(changeSet),
              detail: getChangeDetail(changeSet),
              changeset: JSON.parse(JSON.stringify(changeSet)),
            });
          });

          window.spread = spread;
        })
      })

    },

    restoreVersion(index) {
      if (!this.spread) return;

      this.clearHighlight();
      this.isRestoring = true;

      try {
        this.spread.suspendPaint();

        // 从初始快照恢复
        this.spread.collaboration.fromSnapshot(
          JSON.parse(JSON.stringify(this.initialSnapshot))
        );

        // 重放目标版本之前的所有 changeset
        if (index >= 0) {
          for (let i = 0; i <= index; i++) {
            this.spread.collaboration.applyChangeSet(this.historyRecords[i].changeset);
          }
        }

        // 截断历史记录到目标版本
        this.historyRecords = this.historyRecords.slice(0, index + 1);
      } catch (e) {
        console.error('还原失败:', e);
      } finally {
        this.spread.resumePaint();
      }

      // 延迟关闭 restoring 标志，确保所有同步回调执行完毕
      setTimeout(() => {
        this.isRestoring = false;
      }, 50);
    },

    /**
     * 鼠标悬浮时高亮受影响的单元格区域。
     * 通过 sheet.getRange().backColor() 临时设置背景色。
     */
    highlightRecord(record, index) {
      console.log(record)
      this.clearHighlight();
      if (!this.spread || !record.changeset) return;

      const rawRanges = getAffectedRanges(record.changeset);
      if (rawRanges.length === 0) return;

      // 将原始坐标按后续变更集进行前向变换
      const ranges = rawRanges
        .map(r => transformRangeAfterVersion(r, index, this.historyRecords))
        .filter(Boolean);
      if (ranges.length === 0) return;

      this.isHighlighting = true;
      const sheet = this.spread.getActiveSheet();
      const maxRow = sheet.getRowCount();
      const maxCol = sheet.getColumnCount();

      this.spread.suspendPaint();
      ranges.forEach(range => {
        let row = range.row;
        let col = range.col;
        let rowCount = range.rowCount === -1 ? maxRow : range.rowCount;
        let colCount = range.colCount === -1 ? maxCol : range.colCount;

        // 跳过越界区域
        if (row < 0 || col < 0 || row >= maxRow || col >= maxCol) return;
        rowCount = Math.min(rowCount, maxRow - row);
        colCount = Math.min(colCount, maxCol - col);
        if (rowCount <= 0 || colCount <= 0) return;

        const rangeObj = sheet.getRange(row, col, rowCount, colCount);
        // 保存原始背景色
        this.savedHighlights.push({
          row, col, rowCount, colCount,
          originalBackColor: rangeObj.backColor(),
        });
        // 应用高亮
        rangeObj.backColor('rgba(255, 235, 59, 0.45)');
      });
      this.spread.resumePaint();
    },

    /**
     * 鼠标离开时恢复原始背景色。
     */
    clearHighlight() {
      if (!this.savedHighlights || this.savedHighlights.length === 0 || !this.spread) return;

      this.isHighlighting = true;
      const sheet = this.spread.getActiveSheet();
      this.spread.suspendPaint();
      this.savedHighlights.forEach(h => {
        if (h.row < sheet.getRowCount() && h.col < sheet.getColumnCount()) {
          sheet.getRange(h.row, h.col, h.rowCount, h.colCount)
            .backColor(h.originalBackColor || undefined);
        }
      });
      this.spread.resumePaint();
      this.savedHighlights = [];

      setTimeout(() => {
        this.isHighlighting = false;
      }, 50);
    },
  },
};
</script>

<style>
.show-popup-icon {
  background-image: url("../../assets/audit-trail.svg");
}
.switch-user-icon {
  background-image: url("../../assets/permission.svg");
}
</style>

<style scoped>
.demo-page {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

.spread-container {
  width: 100%;
  height: 100%;
}

/* ====== User Badge & Dropdown ====== */
.user-badge {
  position: fixed;
  top: 12px;
  right: 12px;
  z-index: 9999;
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.95);
  padding: 6px 14px 6px 8px;
  border-radius: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.12);
  backdrop-filter: blur(8px);
  cursor: pointer;
  user-select: none;
  transition: box-shadow 0.15s;
}

.user-badge:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.18);
}

.user-badge .user-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  flex-shrink: 0;
}

.user-badge .user-avatar.small {
  width: 22px;
  height: 22px;
  font-size: 12px;
}

.user-badge-name {
  font-size: 13px;
  font-weight: 500;
  color: #333;
  white-space: nowrap;
}

.dropdown-arrow {
  transition: transform 0.2s;
  color: #999;
  flex-shrink: 0;
}

.dropdown-arrow.open {
  transform: rotate(180deg);
}

.user-dropdown {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  min-width: 160px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  padding: 4px 0;
  z-index: 1000;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  cursor: pointer;
  transition: background 0.1s;
  font-size: 13px;
  color: #333;
}

.dropdown-item:hover {
  background: #f5f7fa;
}

.dropdown-item.active {
  color: #1565C0;
  font-weight: 600;
}

.dropdown-item-name {
  flex: 1;
}

.check-icon {
  flex-shrink: 0;
}

/* ====== Sidebar ====== */
.audit-sidebar {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: 380px;
  background: #fff;
  box-shadow: -4px 0 16px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e8ecf1;
  flex-shrink: 0;
}

.sidebar-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #1a1a2e;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  color: #999;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  line-height: 1;
}

.close-btn:hover {
  background: #f0f0f0;
  color: #333;
}

.sidebar-body {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
}

.sidebar-footer {
  padding: 12px 20px;
  border-top: 1px solid #e8ecf1;
  font-size: 13px;
  color: #999;
  text-align: center;
  flex-shrink: 0;
}

/* ====== Record items ====== */
.record-item {
  padding: 12px 20px;
  border-bottom: 1px solid #f0f0f0;
  border-left: 3px solid transparent;
  transition: background 0.15s, border-color 0.15s;
}

.record-item:hover {
  background: #f8f9fa;
}

.record-item.active {
  border-left-color: #4CAF50;
  background: #f1f8f4;
}

.record-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}

.version-badge {
  font-size: 13px;
  font-weight: 600;
  color: #1a1a2e;
}

.record-time {
  font-size: 12px;
  color: #999;
}

.record-user {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 4px;
}

.record-user-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  flex-shrink: 0;
}

.record-user-name {
  font-size: 12px;
  color: #666;
  font-weight: 500;
}

.record-desc {
  font-size: 14px;
  color: #333;
  margin-bottom: 4px;
  line-height: 1.5;
}

.record-detail {
  font-size: 12px;
  color: #888;
  margin-bottom: 8px;
  word-break: break-all;
  line-height: 1.4;
}

.restore-btn {
  font-size: 12px;
  color: #1976D2;
  background: none;
  border: 1px solid #1976D2;
  border-radius: 4px;
  padding: 3px 12px;
  cursor: pointer;
  transition: all 0.15s;
}

.restore-btn:hover {
  background: #1976D2;
  color: #fff;
}

.current-tag {
  display: inline-block;
  font-size: 12px;
  color: #4CAF50;
  background: #E8F5E9;
  padding: 3px 10px;
  border-radius: 4px;
  font-weight: 500;
}

.empty-hint {
  text-align: center;
  padding: 40px 20px;
  color: #999;
}

.empty-hint p {
  margin: 4px 0;
}

.empty-hint .sub {
  font-size: 13px;
  color: #bbb;
}

/* ====== Transition ====== */
.sidebar-slide-enter-active,
.sidebar-slide-leave-active {
  transition: transform 0.3s ease;
}

.sidebar-slide-enter-from,
.sidebar-slide-leave-to {
  transform: translateX(100%);
}
</style>

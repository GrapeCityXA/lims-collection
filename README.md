# LIMS Demo 汇总（SpreadJS）

基于 **Vue 3 + Vite + SpreadJS Designer** 的实验室信息管理系统（LIMS）能力演示集，展示在 LIMS 业务流程中嵌入类 Excel 表格能力的典型方案：数据校验、操作留痕、批量导出、数据修约、单元格级权限控制、分页重复表头。

> 本项目为演示用途，报告列表等数据为前端 Mock 数据，模板与导出能力依赖配套后端服务。

## Demo 一览

| 路由 | 名称 | 说明 |
| --- | --- | --- |
| `/` | 首页 | Demo 入口页，卡片式导航，点击在新标签页打开对应 Demo |
| `/data-validation` | ✅ 数据校验 | 通过自定义规则弹窗为单元格生成公式校验器，录入时实时提示 |
| `/audit-trail` | 📝 操作留痕 | 记录每次编辑的变更集，支持按版本还原、变更区域高亮、切换用户 |
| `/batch-export` | 📦 批量导出 | 报告列表勾选后批量打包下载 Excel（后端合并导出） |
| `/custom-formula` | 🔢 自定义公式（修约） | 注册 FDA（四舍六入五成双）与常规修约自定义函数，弹窗配置后写入公式 |
| `/permission-management` | 🔒 权限管理 | 按“实验员 / 分析员”角色控制单元格可编辑范围，模板保存与填报 |
| `/table-header-repeat` | 📋 重复表格标题行 | 打印分页时自动在每页顶部复制表格标题行，支持打印预览 |

权限管理下还有两个二级页面：

- `/edit-template/:id`：编辑模板并为选中区域配置可编辑身份
- `/fill-template/:id/:role`：以指定身份填报，仅解锁有权限的单元格

## 技术栈

- **Vue 3.5**（Options API）+ **Vue Router 4**（Hash 模式）
- **Vite 8** 构建
- **SpreadJS 19.1**：`@grapecity-software/spread-sheets`、`spread-sheets-designer-vue`、IO、打印、PDF、协作等模块
- **driver.js 1.4**：页面内分步使用引导
- **Inter 字体（字体 CDN）+ 系统中文回退**：页面 CSS 与 SpreadJS 画布统一字体栈
- **pnpm** 包管理（仓库内为 `pnpm-lock.yaml`）

## 快速开始

环境要求：Node.js 20.19+ 或 22.12+（Vite 8 要求）。

```bash
pnpm install
pnpm dev        # 本地开发，等价于 vite --host
pnpm build      # 生产构建，输出到 dist/
pnpm preview    # 本地预览构建结果
```

Vite 配置了 `base: '/spreadjs/demos/lims/'`，本地开发地址为：

```
http://localhost:5173/spreadjs/demos/lims/
```

## 环境变量

| 文件 | 变量 | 说明 |
| --- | --- | --- |
| `.env.development` | `VITE_API_BASE=http://localhost:8081` | 本地后端地址 |
| `.env.production` | `VITE_API_BASE=https://...grapecity.com.cn` | 线上后端地址 |

`src/config.js` 暴露 `API_BASE`，所有接口请求均基于该变量拼接。

## 目录结构

```
├── index.html                 # 入口 HTML（含 GTM / Google Analytics）
├── public/
│   ├── site-header.css        # 官网通用头部样式（来自 _shared/site-header）
│   └── spjs_logo.png          # 通用头部 logo
├── vite.config.js             # base 路径与 Vue 插件
├── src/
│   ├── main.js                # 注册 SpreadJS Designer / Vue 表格组件，引入全局样式
│   ├── router/index.js        # 路由表 + 按页面设置标题与 emoji favicon
│   ├── config.js              # API_BASE、GitHub 仓库地址
│   ├── guide/index.js         # 各页面的 driver.js 引导步骤
│   ├── components/Toast/      # 全局 Toast
│   ├── assets/                # .sjs 示例工作簿、图标、SVG 与 fonts.css
│   ├── utils/spreadFont.js    # 统一 SpreadJS 画布字体并在字体加载后重绘
│   └── views/
│       ├── Home.vue           # Demo 入口页（汇总页）
│       ├── SiteHeader.vue     # 官网通用头部，仅汇总页使用
│       ├── DataValidation/    # index.vue + popup.vue
│       ├── AuditTrail/
│       ├── BatchExport/
│       ├── CustomFormula/     # index.vue + popup.vue
│       ├── PermissionManagement/  # 列表、编辑模板、填报
│       └── TableHeaderRepeat/
├── article/                   # 配套系列文章（Markdown）
└── temp/                      # 素材与截图（不参与构建）
```

## 通用头部与字体

- **通用头部**：仅 Demo 汇总页（`Home.vue`）渲染，`src/views/SiteHeader.vue` 直接复制自 `_shared/site-header/site-header.html`，样式整份引用 `public/site-header.css`，logo 为 `public/spjs_logo.png`。各 Demo 子页面保持全屏布局，不带头部。
- **字体**：`src/assets/fonts.css` 通过字体 CDN 引入 Inter 400 / 600，中文按 `--font-sans` 字体栈回退；`src/utils/spreadFont.js` 把主题字体、单元格字体和 `.spjs` 模板中的显式字体统一到同一字体栈，并在 `document.fonts.ready` 后重绘画布。
- 字体 CDN 有防盗链，localhost 下浏览器会因 CORS 回退到系统字体，属预期行为，需在正式域名复核一次。

## 各 Demo 实现要点

### 数据校验

- 在 Designer 默认 Ribbon 上追加「自定义操作 → 数据校验规则」按钮。
- 弹窗（`popup.vue`）为**无遮罩**浮层，打开时仍可点击表格；单元格位置、取值单元格使用 SpreadJS `FormulaTextBox` 区域选择器。
- 规则由若干条件（如 `a > 100 && b > a`）与布尔组合（如 `1 && (2 || 3)`）构成，确认时解析为最终公式，通过 `GC.Spread.Sheets.DataValidation.createFormulaValidator` 生成公式校验器并挂到目标单元格，非法数据高亮并弹出提示。

### 操作留痕

- 基于 `spread-sheets-collaboration-addon`：加载时用 `collaboration.toSnapshot()` 保存初始快照，`onChangeSet` 监听每次变更集，记录操作人、时间、操作描述与涉及区域。
- 还原版本时先 `fromSnapshot` 回到初始状态，再按顺序重放目标版本之前的变更集。
- 侧边栏悬浮某条记录时，高亮该次变更影响的单元格区域（坐标会按后续变更前向变换）。
- 通过 `GC.Spread.Common.UserManager` 切换当前用户，验证多人审计场景。

### 批量导出

- 纯 Vue 实现的报告列表：多条件筛选、分页、跨页勾选。
- 点击「批量下载」后 `POST ${API_BASE}/report/batch-export`，请求体为 `{ ids: [...] }`，响应为 ZIP 文件流，前端用 Blob 触发下载。

### 自定义公式（修约）

- 注册两个自定义函数：
  - `FDA(value, places)`：四舍六入五成双（计量行业常用修约规则）
  - `REGULARROUNDING(value, condition1, interval1, ...)`：按条件区间做常规修约，支持多组「条件表达式 + 修约间隔」
- 修约弹窗配置目标单元格、原始数据来源、修约类型与保留位数，确认后直接把公式写入目标区域（如 `=FDA(B2,2)`），规则以单元格引用为键缓存在页面内。

### 权限管理

- 模板列表页展示报告模板，支持搜索、分页，可进入「编辑模板」或选择身份「开始填报」。
- **编辑模板**：右键上下文菜单新增「权限管理」，把选中区域允许编辑的身份列表以 JSON 写入区域 `tag`；「保存模板」通过 `spread.save()` 导出为 `.sjs`，以 `multipart/form-data` 提交到 `POST ${API_BASE}/template/save`。
- **填报页**：从 `GET ${API_BASE}/template/:id` 拉取模板，开启工作表保护，遍历带 `tag` 的区域，按当前角色解锁单元格（`locked(false)`）并标色；锁定时禁用相关格式命令（`enableContext: "!IsSelectionLocked"`）。页面仅保留「开始」选项卡中的必要命令，并绑定 `CellBindingSource` 数据源。

### 重复表格标题行

- 通过 `spread.pageInfo()` 获取打印分页结果，结合自定义名称记录的表头行范围，在每个分页顶部插入表头行副本。
- 表头元数据写入 sheet `tag`，行范围写入自定义名称，插入/删除行后范围自动跟随；右侧面板展示分页信息、sheet tag 与已设置表头列表。
- 支持「设置为表格标题行 / 取消表格标题行」右键命令，以及打印预览。

## 使用引导

每个 Demo 页面右上角都有「使用引导」浮动按钮，基于 driver.js 实现分步高亮，部分步骤会自动触发页面操作（打开弹窗、右键菜单等）。所有引导步骤集中定义在 `src/guide/index.js`，按页面导出 `startXxxGuide()` 方法。

## 后端接口约定

| 方法 | 路径 | 请求 | 响应 |
| --- | --- | --- | --- |
| `GET` | `/template/:id` | 模板 ID | `.sjs` 文件流 |
| `POST` | `/template/save` | `multipart/form-data`：`template`（`.sjs` 文件）、`id` | 保存结果 |
| `POST` | `/report/batch-export` | JSON：`{ ids: number[] }` | ZIP 文件流 |

## 构建与部署

```bash
pnpm build
```

将 `dist/` 部署到站点下 `/spreadjs/demos/lims/` 路径即可。路由使用 Hash 模式，无需服务端额外配置 history 回退；但静态资源路径依赖 `vite.config.js` 中的 `base`，换路径部署时需同步修改。

## 注意事项

- 代码中的 `GC.Spread.Sheets.LicenseKey` 与 `Designer.LicenseKey` 为 **GrapeCity 内部试用授权**，对外使用请替换为自己的授权。
- 字体 CDN（`gcdn-cdn.grapecity.com.cn`）有防盗链，本地 localhost 会回退系统字体；正式域名部署后需确认字体请求与画布字体正常。
- `index.html` 内置了 Google Tag Manager（`GTM-WFNBSLH`）与 Google Analytics（`UA-98623245-5`），其他环境部署时请移除或替换。
- `temp/`、`article/`、`dist/`、`.claude/` 已在 `.gitignore` 中忽略。

## 相关文章

`article/` 目录下为配套的系列文章，从“为什么 LIMS 需要类 Excel 能力”讲到各功能的实现思路与合规闭环，可作为 Demo 的延伸阅读。

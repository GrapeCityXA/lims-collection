import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'

const baseConfig = {
  showProgress: true,
  showButtons: ['next', 'previous', 'close'],
  nextBtnText: '下一步',
  prevBtnText: '上一步',
  doneBtnText: '完成',
  closeBtnText: '关闭',
  progressText: '{{current}} / {{total}}',
  popoverClass: 'lims-guide-popover',
}

/**
 * 各页面的引导步骤配置
 * key: 页面标识，与 startGuide(pageKey) 配合使用
 */
export const guideSteps = {
  batchExport: [
    {
      element: 'tbody tr:first-child .col-checkbox',
      popover: {
        title: '选择数据',
        description: '勾选第一列的复选框，可以选择需要导出的数据行。也可以勾选表头的全选框一次性选中当前页所有数据。',
        side: 'right',
        align: 'start',
      },
    },
    {
      element: '.btn-batch-download',
      popover: {
        title: '批量下载',
        description: '点击「批量下载」按钮，可以将所有已勾选的数据打包下载为 Excel 文件。',
        side: 'bottom',
        align: 'end',
      },
    },
  ],
}

/**
 * 启动指定页面的用户引导
 * @param {string} pageKey - 页面标识，对应 guideSteps 中的 key
 */
export function startGuide(pageKey) {
  const steps = guideSteps[pageKey]
  if (!steps || steps.length === 0) return

  const driverObj = driver({
    ...baseConfig,
    steps,
  })

  driverObj.drive()
}

// ===================== 自定义公式修约页面专用引导 =====================

export function startCustomFormulaGuide() {
  const driverObj = driver({
    ...baseConfig,
    steps: [
      {
        element: '[data-id="home"]',
        popover: {
          title: 'SpreadJS 表格',
          description: '您可以像使用 Excel 一样在当前页面中进行数据编辑、公式计算等操作。',
          onNextClick: () => {
            document.querySelector('[data-id="customOperation"]')?.click()
            setTimeout(() => driverObj.moveNext(), 100)
          },
        },
      },
      {
        element: '[data-command="ribbon.showPopup"]',
        popover: {
          title: '数据修约',
          description: '点击此按钮可以对当前选中的单元格设定数据修约规则。点击「下一步」将自动打开设置面板。',
          onNextClick: () => {
            document.querySelector('[data-command="ribbon.showPopup"]')?.click()
            setTimeout(() => driverObj.moveNext(), 100)
          },
        },
      },
      {
        element: '.popup-body .form-row:nth-of-type(2)',
        popover: {
          title: '单元格位置',
          description: '设定要对哪个单元格设定数据修约。',
          side: 'right',
        },
      },
      {
        element: '.popup-body .form-row:nth-of-type(3)',
        popover: {
          title: '原始数据位置',
          description: '计量检定行业都需要保留最原始的数据，这里要设定在做数据修约时，原始数据来源于哪个单元格。',
          side: 'right',
        },
      },
      {
        element: '.popup-body .form-row:nth-of-type(4)',
        popover: {
          title: '修约类型',
          description: '选择修约的类型，支持四舍六入五成双和常规修约。',
          side: 'right',
        },
      },
      {
        element: '.popup-body .form-row:nth-of-type(5)',
        popover: {
          title: '保留位数',
          description: '设定修约后应当保留多少位小数。',
          side: 'right',
        },
      },
    ],
  })

  driverObj.drive()
}

// ===================== 操作留痕页面专用引导 =====================

export function startAuditTrailGuide() {
  const driverObj = driver({
    ...baseConfig,
    steps: [
      {
        element: '[data-command="ribbon.showAuditPanel"]',
        popover: {
          title: '历史版本',
          description: '点击后可以打开历史版本的侧边栏，查看所有操作记录。点击「下一步」将自动打开侧边栏。',
          onNextClick: () => {
            document.querySelector('[data-command="ribbon.showAuditPanel"]')?.click()
            setTimeout(() => driverObj.moveNext(), 100)
          },
        },
      },
      {
        element: '.sidebar-body .record-item',
        popover: {
          title: '操作记录',
          description: '这里是历史操作记录的信息，记录了谁在哪里做了什么事情。',
          side: 'left',
        },
      },
      {
        element: '.sidebar-body .restore-btn',
        popover: {
          title: '还原版本',
          description: '点击此按钮可以将表格回退到该版本的状态。',
          side: 'left',
        },
      },
      {
        element: '.user-badge',
        popover: {
          title: '切换用户',
          description: '点击可以切换当前操作的用户身份，不同用户的操作会被分别记录。',
          side: 'bottom',
        },
      },
    ],
  })

  driverObj.drive()
}

// ===================== 数据校验页面专用引导 =====================

export function startDataValidationGuide() {
  const driverObj = driver({
    ...baseConfig,
    steps: [
      {
        element: '[data-id="home"]',
        popover: {
          title: 'SpreadJS 表格',
          description: '您可以像使用 Excel 一样在当前页面中进行数据编辑、公式计算等操作。',
          onNextClick: () => {
            document.querySelector('[data-id="customOperation"]')?.click()
            setTimeout(() => driverObj.moveNext(), 100)
          }
        },
      },
      {
        element: '[data-command="ribbon.showPopup"]',
        popover: {
          title: '数据校验规则',
          description: '点击此按钮可以为当前选中的单元格设定数据校验规则。点击「下一步」将自动打开设置面板。',
          onNextClick: () => {
            document.querySelector('[data-command="ribbon.showPopup"]')?.click()
            setTimeout(() => driverObj.moveNext(), 100)
          },
        },
      },
      {
        element: '.popup-body > .form-row:first-of-type',
        popover: {
          title: '单元格位置',
          description: '设定要对哪个单元格设定数据校验规则。',
          side: 'right',
        },
      },
      {
        element: '.popup-body > .form-row:nth-of-type(2)',
        popover: {
          title: '规则名称',
          description: '为当前校验规则设定一个名称，方便后续管理和识别。',
          side: 'right',
        },
      },
      {
        element: '.values-list .value-row:first-of-type',
        popover: {
          title: '设定校验值',
          description: '设定数据校验要用到的单元格，名称为 a、b、c 等，一般来说 a 要和单元格位置保持一致。',
          side: 'bottom',
        },
      },
      {
        element: '.value-actions .link-btn',
        popover: {
          title: '添加值',
          description: '点击可添加更多要用到的单元格变量。',
          side: 'bottom',
        },
      },
      {
        element: '.condition-row:first-of-type',
        popover: {
          title: '条件设置',
          description: '设定单元格的值需要满足哪些要求，比如 a>100&&b>a 等等，此字符串将解析为一个布尔值，标记为 1、2、3。',
          side: 'right',
        },
      },
      {
        element: '.conditions-list + .link-btn',
        popover: {
          title: '添加条件',
          description: '点击可添加更多的条件要求。',
          side: 'bottom',
        },
      },
      {
        element: '.section .form-row',
        popover: {
          title: '公式组合',
          description: '设定上一步布尔值的组合方式，比如 1||2、1&&2、1&&(2||3) 等等。',
          side: 'right',
        },
      },
      {
        element: '.popup-body > .form-row:last-of-type',
        popover: {
          title: '提示信息',
          description: '设定当单元格值不满足规则时，显示给用户的提示信息。',
          side: 'right',
        },
      },
    ],
  })

  driverObj.drive()
}

// ===================== 权限管理页面专用引导 =====================

export function startPermissionManagementGuide() {
  const driverObj = driver({
    ...baseConfig,
    steps: [
      {
        element: 'tbody tr:first-child .btn-edit',
        popover: {
          title: '编辑模板',
          description: '点击「编辑模板」可以进入编辑模板页，对报告模板进行设计和权限配置。',
          side: 'left',
          align: 'start',
        },
      },
      {
        element: 'tbody tr:first-child .btn-fill',
        popover: {
          title: '开始填报',
          description: '点击「开始填报」可以选择身份（实验员/分析员），确认后进入对应的填报页面。点击「下一步」将自动打开弹窗。',
          side: 'left',
          align: 'start',
          onNextClick: () => {
            document.querySelector('tbody tr:first-child .btn-fill')?.click()
            setTimeout(() => driverObj.moveNext(), 100)
          },
        },
      },
      {
        element: '.modal-container',
        popover: {
          title: '选择填报身份',
          description: '点击「开始填报」后会弹出此弹窗，可以选择以实验员或分析员的身份进入填报页面。',
          side: 'left',
        },
      },
    ],
  })

  driverObj.drive()
}

// ===================== 编辑模板页面专用引导 =====================

export function startEditTemplateGuide() {
  const driverObj = driver({
    ...baseConfig,
    steps: [
      {
        element: '#vp_vp',
        popover: {
          title: 'SpreadJS 表格',
          description: '在表格中选中单元格后右键，可以打开上下文菜单进行权限管理。点击「下一步」将自动打开右键菜单。',
          onNextClick: () => {
            const element = document.getElementById('vp_vp');
            // 创建一个 contextmenu 事件
            const event = new MouseEvent('contextmenu', {
              bubbles: true,      // 事件是否冒泡
              cancelable: true,   // 是否可取消（阻止默认菜单）
              view: window,
              button: 2,          // 右键（0左键, 1中键, 2右键）
              buttons: 2,         // 表示右键被按下（按位掩码）
              clientX: 300,       // 可选：鼠标X坐标
              clientY: 300        // 可选：鼠标Y坐标
            });
            // 在目标元素上触发事件
            element.dispatchEvent(event);
            // 等菜单渲染后，找到"权限管理"文本的元素，给其父级加上 id
            setTimeout(() => {
              const all = document.querySelectorAll('li, [role="menuitem"], .context-menu-item')
              for (const el of all) {
                if (el.textContent.trim().startsWith('权限管理')) {
                  el.id = 'guide-perm-menu-item'
                  break
                }
              }
              driverObj.moveNext()
            }, 300)
          },
        },
      },
      {
        element: '#guide-perm-menu-item',
        popover: {
          title: '权限管理',
          description: '点击此菜单可以打开配置权限管理的弹窗，设置哪些身份可以编辑选中的单元格。',
          onNextClick: () => {
            document.querySelector('#guide-perm-menu-item')?.click()
            setTimeout(() => driverObj.moveNext(), 100)
          },
        },
      },
      {
        element: '.perm-options',
        popover: {
          title: '选择身份',
          description: '这里可以选择你想要配置的可以编辑此单元格的身份。',
          side: 'left',
        },
      },
    ],
  })

  driverObj.drive()
}

// ===================== 表格标题行分页重复页面专用引导 =====================

export function startTableHeaderRepeatGuide() {
  const driverObj = driver({
    ...baseConfig,
    steps: [
      {
        element: '.setDataSource',
        popover: {
          title: '设置数据源',
          description: '这里可以切换不同长度的数据源：长数据用于演示分页效果，短数据用于快速预览。',
          side: 'right',
        },
      },
      {
        element: '.pageBox',
        popover: {
          title: '分页信息',
          description: '这里显示当前 sheet 的打印分页情况，包括总页数以及每一页对应的行范围。',
          side: 'right',
        },
      },
      {
        element: '.genRepeatedHeaders',
        popover: {
          title: '生成重复表头',
          description: '基于分页信息，动态地自动在每一页顶部插入重复的表格标题行。点击「下一步」将自动在表格区域执行右键，演示如何把选中行设置为可重复的表格标题行。',
          side: 'right',
          onNextClick: () => {
            const element = document.getElementById('vp_vp');
            // 创建一个 contextmenu 事件
            const event = new MouseEvent('contextmenu', {
              bubbles: true,
              cancelable: true,
              view: window,
              button: 2,
              buttons: 2,
              clientX: 400,
              clientY: 300
            });
            element.dispatchEvent(event);
            // 等菜单渲染后，找到"设置为表格标题行"文本的元素，给其父级的父级加上 id
            setTimeout(() => {
              const all = document.querySelectorAll('li, [role="menuitem"], .context-menu-item')
              for (const el of all) {
                if (el.textContent.trim().startsWith('设置为表格标题行')) {
                  const target = el.parentElement || el
                  target.id = 'guide-set-header-menu-item'
                  break
                }
              }
              driverObj.moveNext()
            }, 300)
          },
        },
      },
      {
        element: '#guide-set-header-menu-item',
        popover: {
          title: '设置为表格标题行',
          description: '点击此菜单可以把当前选中的行设置为表格标题行，该行会在每一页打印分页时重复出现。',
          side: 'right',
        },
      },
      {
        element: '.printPreview',
        popover: {
          title: '打印预览',
          description: '点击此按钮会先生成重复表头，再打开打印预览弹框，可以在预览中查看最终的打印效果。',
          side: 'right',
        },
      },
      {
        element: '.panel-section:last-of-type',
        popover: {
          title: '已设置表头列表',
          description: '这里展示了当前 sheet 中所有已设置为可重复表格标题行的范围，可以在此删除不再需要的表头。',
          side: 'right',
        },
      },
    ],
  })

  driverObj.drive()
}

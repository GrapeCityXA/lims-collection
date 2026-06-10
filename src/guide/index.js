import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'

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
  permissionManagement: [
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
        description: '点击「开始填报」可以选择身份（实验员/分析员），确认后进入对应的填报页面。',
        side: 'left',
        align: 'start',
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
    showProgress: true,
    showButtons: ['next', 'previous', 'close'],
    nextBtnText: '下一步',
    prevBtnText: '上一步',
    doneBtnText: '完成',
    closeBtnText: '关闭',
    progressText: '{{current}} / {{total}}',
    popoverClass: 'lims-guide-popover',
    steps,
  })

  driverObj.drive()
}

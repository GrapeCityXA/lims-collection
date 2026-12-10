/**
 * 统一 SpreadJS 画布字体：
 * - 主题正文字体：Inter（拉丁）+ 微软雅黑（东亚）
 * - 已带显式字体的单元格，只替换字体族，保留字号和字重
 * - 字体加载完成后重绘一次，避免首屏停在回退字体
 */
import * as GC from '@grapecity-software/spread-sheets'

const FONT_STACK = '"Inter", "Microsoft YaHei", "微软雅黑", -apple-system, BlinkMacSystemFont, "Noto Sans", "Liberation Sans", "PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Noto Sans SC", "WenQuanYi Micro Hei", system-ui, sans-serif'
const LATIN_FONT = 'Inter'
const EAST_ASIAN_FONT = 'Microsoft YaHei'

let fontParser = null

const normalizeFont = (font) => {
  if (!font) {
    return font
  }
  if (!fontParser) {
    fontParser = document.createElement('span')
  }
  // 交给浏览器解析 CSS font 字符串，再只替换字体族
  fontParser.style.font = ''
  fontParser.style.font = font
  if (!fontParser.style.font) {
    return font
  }
  fontParser.style.fontFamily = FONT_STACK
  return fontParser.style.font || font
}

const applyThemeFont = (sheet) => {
  try {
    let theme = sheet.currentTheme()
    if (!theme || typeof theme.font !== 'function') {
      theme = new GC.Spread.Sheets.Theme('SpreadJS Demo')
    }
    theme.font().bodyFont(LATIN_FONT)
    theme.font().headingFont(LATIN_FONT)
    theme.font().bodyEastAsianFont(EAST_ASIAN_FONT)
    theme.font().headingEastAsianFont(EAST_ASIAN_FONT)
    sheet.currentTheme(theme)
  } catch (e) {
    console.warn('设置 SpreadJS 主题字体失败', e)
  }
}

const applyCellFont = (sheet) => {
  const type = GC.Spread.Sheets.UsedRangeType
  const used = sheet.getUsedRange((type.style || 2) | (type.data || 16))
  if (!used) {
    return
  }
  // 防止极端情况下遍历整张表
  if (used.rowCount * used.colCount > 200000) {
    return
  }
  for (let row = used.row; row < used.row + used.rowCount; row++) {
    for (let col = used.col; col < used.col + used.colCount; col++) {
      const style = sheet.getStyle(row, col)
      if (!style || !style.font) {
        continue
      }
      const font = normalizeFont(style.font)
      if (font !== style.font) {
        style.font = font
        sheet.setStyle(row, col, style)
      }
    }
  }
}

const repaintAfterFontsReady = (spread) => {
  if (spread.__fontRepaintBound) {
    return
  }
  spread.__fontRepaintBound = true
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      try {
        spread.repaint()
      } catch (e) {
        // 工作簿已销毁时忽略
      }
    })
  }
}

/**
 * 把 SpreadJS 的主题字体、单元格字体与页面 CSS 字体栈对齐，
 * 并在字体加载完成后重绘一次画布。
 * @param {GC.Spread.Sheets.Workbook} spread
 */
export const applySpreadFont = (spread) => {
  if (!spread || !GC.Spread || !GC.Spread.Sheets) {
    return
  }
  spread.suspendPaint()
  try {
    const sheetCount = spread.getSheetCount()
    for (let i = 0; i < sheetCount; i++) {
      const sheet = spread.getSheet(i)
      if (!sheet) {
        continue
      }
      applyThemeFont(sheet)
      applyCellFont(sheet)
    }
  } finally {
    spread.resumePaint()
  }
  repaintAfterFontsReady(spread)
}

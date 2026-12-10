export const API_BASE = import.meta.env.VITE_API_BASE || ''

// GitHub 仓库地址，用于各页面的「查看源码」入口
export const GITHUB_REPO = 'https://github.com/GrapeCityXA/lims-collection'
const GITHUB_BRANCH = 'master'

/**
 * 生成仓库内某个目录/文件的 GitHub 链接
 * @param {string} path - 仓库内相对路径，为空时指向仓库根目录
 */
export function githubSourceUrl(path = '') {
  if (!path) return GITHUB_REPO
  return `${GITHUB_REPO}/tree/${GITHUB_BRANCH}/${path}`
}

import { createRouter, createWebHashHistory } from 'vue-router'
import Home from '../views/Home.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: { title: 'LIMS Demo - SpreadJS', icon: '🧪' },
  },
  {
    path: '/data-validation',
    name: 'DataValidation',
    component: () => import('../views/DataValidation/index.vue'),
    meta: { title: '数据校验', icon: '✅' },
  },
  {
    path: '/audit-trail',
    name: 'AuditTrail',
    component: () => import('../views/AuditTrail/index.vue'),
    meta: { title: '操作留痕', icon: '📝' },
  },
  {
    path: '/batch-export',
    name: 'BatchExport',
    component: () => import('../views/BatchExport/index.vue'),
    meta: { title: '批量导出', icon: '📦' },
  },
  {
    path: '/custom-formula',
    name: 'CustomFormula',
    component: () => import('../views/CustomFormula/index.vue'),
    meta: { title: '自定义公式（修约）', icon: '🔢' },
  },
  {
    path: '/permission-management',
    name: 'PermissionManagement',
    component: () => import('../views/PermissionManagement/index.vue'),
    meta: { title: '权限管理', icon: '🔒' },
  },
  {
    path: '/table-header-repeat',
    name: 'TableHeaderRepeat',
    component: () => import('../views/TableHeaderRepeat/index.vue'),
    meta: { title: '重复表格标题行', icon: '📋' },
  },
  {
    path: '/edit-template/:id',
    name: 'EditTemplate',
    component: () => import('../views/PermissionManagement/editTemplate.vue'),
    meta: { title: '编辑模板', icon: '✏️' },
  },
  {
    path: '/fill-template/:id/:role',
    name: 'FillTemplate',
    component: () => import('../views/PermissionManagement/fillTemplate.vue'),
    meta: { title: '填报', icon: '📋' },
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

function setFavicon(emoji) {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  ctx.font = '56px serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(emoji, 32, 34)
  let link = document.querySelector("link[rel~='icon']")
  if (!link) {
    link = document.createElement('link')
    link.rel = 'icon'
    document.head.appendChild(link)
  }
  link.href = canvas.toDataURL('image/png')
}

router.afterEach((to) => {
  document.title = to.meta.title || 'LIMS Demo - SpreadJS'
  if (to.meta.icon) {
    setFavicon(to.meta.icon)
  }
})

export default router

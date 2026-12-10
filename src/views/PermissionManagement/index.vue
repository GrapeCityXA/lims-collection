<template>
  <div class="permission-mgmt">
    <!-- 搜索区域 -->
    <div class="search-bar">
      <div class="search-fields">
        <div class="search-item">
          <label>模板名称</label>
          <input v-model="searchForm.templateName" placeholder="请输入" />
        </div>
        <div class="search-item">
          <label>报告状态</label>
          <select v-model="searchForm.status">
            <option value="">全部</option>
            <option value="待填报">待填报</option>
            <option value="填报中">填报中</option>
            <option value="已完成">已完成</option>
          </select>
        </div>
        <div class="search-item">
          <label>检验科室</label>
          <input v-model="searchForm.department" placeholder="请输入" />
        </div>
        <button class="btn btn-primary" @click="handleSearch">搜索</button>
        <button class="btn btn-default" @click="handleReset">重置</button>
        <button class="btn btn-guide" @click="handleStartGuide">使用引导</button>
      </div>
    </div>

    <!-- 表格 -->
    <div class="table-wrapper">
      <table class="data-table">
        <thead>
          <tr>
            <th class="col-index">序号</th>
            <th class="col-template">模板名称</th>
            <th class="col-device">设备号</th>
            <th class="col-dept">检验科室</th>
            <th class="col-type">业务类型</th>
            <th class="col-status">报告状态</th>
            <th class="col-date">检验日期</th>
            <th class="col-action">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in pagedData" :key="row.id">
            <td class="col-index">{{ row.index }}</td>
            <td class="col-template">{{ row.templateName }}</td>
            <td>{{ row.deviceNo }}</td>
            <td>{{ row.department }}</td>
            <td>{{ row.businessType }}</td>
            <td class="col-status">
              <span :class="['status-tag', statusClass(row.status)]">{{ row.status }}</span>
            </td>
            <td>{{ row.inspectionDate }}</td>
            <td class="col-action">
              <button class="btn-link btn-edit" @click="handleEditTemplate(row)">编辑模板</button>
              <button class="btn-link btn-fill" @click="handleStartFill(row)">开始填报</button>
            </td>
          </tr>
          <tr v-if="pagedData.length === 0">
            <td colspan="8" class="empty-row">暂无数据</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 分页 -->
    <div class="pagination">
      <span class="pagination-total">共 {{ filteredData.length }} 条</span>
      <div class="pagination-pages">
        <button class="page-btn" :disabled="currentPage === 1" @click="currentPage--">&lt;</button>
        <template v-for="p in visiblePages" :key="p">
          <span v-if="p === '...'" class="page-ellipsis">...</span>
          <button v-else class="page-btn" :class="{ active: p === currentPage }" @click="currentPage = p">
            {{ p }}
          </button>
        </template>
        <button class="page-btn" :disabled="currentPage === totalPages" @click="currentPage++">&gt;</button>
      </div>
      <div class="pagination-size">
        <select v-model="pageSize">
          <option :value="10">10条/页</option>
          <option :value="20">20条/页</option>
          <option :value="50">50条/页</option>
        </select>
      </div>
      <div class="pagination-goto">
        前往 <input v-model.number="gotoPage" class="goto-input" @keyup.enter="jumpToPage" /> 页
      </div>
    </div>

    <!-- 加载遮罩 -->
    <div v-if="loading" class="loading-mask">
      <div class="loading-box">
        <div class="loading-spinner"></div>
        <div class="loading-text">{{ loadingText }}</div>
      </div>
    </div>

    <!-- 身份选择弹窗 -->
    <Transition name="modal">
      <div v-if="showRoleDialog" class="modal-mask" @click.self="showRoleDialog = false">
        <div class="modal-container">
          <div class="modal-header">
            <h3>选择填报身份</h3>
            <button class="modal-close" @click="showRoleDialog = false">&times;</button>
          </div>
          <div class="modal-body">
            <p class="modal-tip">请选择您的身份以开始填报 <strong>{{ activeRow?.templateName }}</strong></p>
            <div class="role-options">
              <label
                v-for="role in roles"
                :key="role.value"
                :class="['role-card', { selected: selectedRole === role.value }]"
                @click="selectedRole = role.value"
              >
                <div class="role-icon">{{ role.icon }}</div>
                <div class="role-info">
                  <div class="role-name">{{ role.label }}</div>
                  <div class="role-desc">{{ role.desc }}</div>
                </div>
                <div class="role-radio">
                  <span :class="['radio-dot', { checked: selectedRole === role.value }]"></span>
                </div>
              </label>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-default" @click="showRoleDialog = false">取消</button>
            <button class="btn btn-primary" :disabled="!selectedRole" @click="confirmRole">确认</button>
          </div>
        </div>
      </div>
    </Transition>
    <GithubLink path="src/views/PermissionManagement" />
  </div>
</template>

<script>
import { startPermissionManagementGuide } from '../../guide'

const MOCK_DATA = generateMockData()

function generateMockData() {
  const businessTypes = ['安装监检', '定期检验', '首次检验', '监督检验']
  const departments = ['检验一科', '检验二科', '检验三科', '检验四科', '检验五科']
  const statuses = ['待填报', '填报中', '已完成']
  const templateNames = [
    '自动扶梯与自动人行道监检报告',
    '曳引式电梯定期检验报告',
    '液压电梯监督检验报告',
    '杂物电梯定期检验报告',
    '起重机械定期检验报告',
    '场（厂）内专用机动车辆检验报告',
  ]
  const rows = []
  for (let i = 1; i <= 60; i++) {
    rows.push({
      id: i,
      index: i,
      templateName: templateNames[Math.floor(Math.random() * templateNames.length)],
      deviceNo: 'T' + String(Math.floor(Math.random() * 900000 + 100000)),
      department: departments[Math.floor(Math.random() * departments.length)],
      businessType: businessTypes[Math.floor(Math.random() * businessTypes.length)],
      status: statuses[Math.floor(Math.random() * statuses.length)],
      inspectionDate: Math.random() > 0.3
        ? '2025-0' + (Math.floor(Math.random() * 9) + 1) + '-' + String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')
        : '未出',
    })
  }
  return rows
}

export default {
  name: 'PermissionManagement',
  data() {
    return {
      searchForm: {
        templateName: '',
        status: '',
        department: '',
      },
      currentPage: 1,
      pageSize: 20,
      gotoPage: null,
      tableData: MOCK_DATA,
      showRoleDialog: false,
      activeRow: null,
      selectedRole: '',
      loading: false,
      loadingText: '正在跳转，请稍候...',
      roles: [
        { value: 'experimenter', label: '实验员', icon: '🧪', desc: '负责实验数据的录入与填报' },
        { value: 'analyst', label: '分析员', icon: '📊', desc: '负责数据的审核与分析确认' },
      ],
    }
  },
  computed: {
    filteredData() {
      return this.tableData.filter(row => {
        if (this.searchForm.templateName && !row.templateName.includes(this.searchForm.templateName)) return false
        if (this.searchForm.status && row.status !== this.searchForm.status) return false
        if (this.searchForm.department && !row.department.includes(this.searchForm.department)) return false
        return true
      })
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.filteredData.length / this.pageSize))
    },
    pagedData() {
      const start = (this.currentPage - 1) * this.pageSize
      return this.filteredData.slice(start, start + this.pageSize)
    },
    visiblePages() {
      const total = this.totalPages
      const current = this.currentPage
      if (total <= 7) {
        return Array.from({ length: total }, (_, i) => i + 1)
      }
      const pages = []
      pages.push(1)
      let start = Math.max(2, current - 1)
      let end = Math.min(total - 1, current + 1)
      if (current <= 3) { start = 2; end = 4 }
      if (current >= total - 2) { start = total - 3; end = total - 1 }
      if (start > 2) pages.push('...')
      for (let i = start; i <= end; i++) pages.push(i)
      if (end < total - 1) pages.push('...')
      pages.push(total)
      return pages
    },
  },
  watch: {
    filteredData() {
      this.currentPage = 1
    },
    pageSize() {
      this.currentPage = 1
    },
  },
  methods: {
    statusClass(status) {
      const map = { '待填报': 'pending', '填报中': 'progress', '已完成': 'done' }
      return map[status] || ''
    },
    handleSearch() {},
    handleStartGuide() {
      startPermissionManagementGuide()
    },
    handleReset() {
      this.searchForm.templateName = ''
      this.searchForm.status = ''
      this.searchForm.department = ''
    },
    handleEditTemplate(row) {
      this.loadingText = '正在打开编辑模板，请稍候...'
      this.loading = true
      this.$router
        .push({ name: 'EditTemplate', params: { id: row.id } })
        .catch(() => {})
        .finally(() => {
          this.loading = false
        })
    },
    handleStartFill(row) {
      this.activeRow = row
      this.selectedRole = ''
      this.showRoleDialog = true
    },
    confirmRole() {
      if (!this.selectedRole) return
      this.loadingText = '正在打开填报页，请稍候...'
      this.loading = true
      this.showRoleDialog = false
      this.$router
        .push({
          name: 'FillTemplate',
          params: { id: this.activeRow.id, role: this.selectedRole },
        })
        .catch(() => {})
        .finally(() => {
          this.loading = false
        })
    },
    jumpToPage() {
      if (this.gotoPage >= 1 && this.gotoPage <= this.totalPages) {
        this.currentPage = this.gotoPage
      }
      this.gotoPage = null
    },
  },
}
</script>

<style scoped>
.permission-mgmt {
  padding: 20px;
  background: #f5f6fa;
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  font-size: 14px;
  color: #333;
}

/* 搜索区域 */
.search-bar {
  background: #fff;
  border-radius: 4px;
  padding: 12px 20px;
  margin-bottom: 16px;
  border: 1px solid #e8ecf1;
}

.search-fields {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 16px;
}

.search-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.search-item label {
  font-size: 14px;
  color: #333;
  white-space: nowrap;
}

.search-item input,
.search-item select {
  height: 32px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  padding: 0 8px;
  font-size: 14px;
  outline: none;
  min-width: 160px;
  transition: border-color 0.2s;
}

.search-item input:focus,
.search-item select:focus {
  border-color: #1890ff;
}

.search-item input::placeholder {
  color: #bbb;
}

/* 按钮 */
.btn {
  height: 32px;
  padding: 0 16px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  border: 1px solid #d9d9d9;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn-primary {
  background: #1890ff;
  color: #fff;
  border-color: #1890ff;
}

.btn-primary:hover {
  background: #40a9ff;
  border-color: #40a9ff;
}

.btn-primary:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.btn-default {
  background: #fff;
  color: #333;
}

.btn-default:hover {
  color: #1890ff;
  border-color: #1890ff;
}

.btn-guide {
  background: #fff;
  color: #1890ff;
  border-color: #1890ff;
  margin-left: auto;
}

.btn-guide:hover {
  background: #e6f7ff;
}

/* 表格 */
.table-wrapper {
  background: #fff;
  border-radius: 4px;
  border: 1px solid #e8ecf1;
  overflow: auto;
  flex: 1;
  min-height: 0;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.data-table th,
.data-table td {
  padding: 10px 12px;
  text-align: left;
  border-bottom: 1px solid #f0f0f0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.data-table thead th {
  background: #fafafa;
  font-weight: 600;
  color: #333;
  font-size: 13px;
  position: sticky;
  top: 0;
  z-index: 1;
}

.data-table tbody tr:hover {
  background: #f5f7fa;
}

.col-index {
  width: 56px;
  text-align: center !important;
}

.col-template {
  max-width: 160px;
}

.col-device {
  width: 100px;
}

.col-dept {
  width: 100px;
}

.col-type {
  width: 100px;
}

.col-status {
  width: 150px;
  text-align: center !important;
}

.col-date {
  width: 150px;
}

.col-action {
  width: 250px;
  text-align: center !important;
}

/* 状态标签 */
.status-tag {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 3px;
}

.status-tag.pending {
  color: #faad14;
  background: #fffbe6;
}

.status-tag.progress {
  color: #1890ff;
  background: #e6f7ff;
}

.status-tag.done {
  color: #52c41a;
  background: #f6ffed;
}

/* 操作按钮 */
.btn-link {
  background: none;
  border: none;
  font-size: 13px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn-edit {
  color: #1890ff;
}

.btn-edit:hover {
  background: #e6f7ff;
}

.btn-fill {
  color: #52c41a;
  margin-left: 8px;
}

.btn-fill:hover {
  background: #f6ffed;
}

.empty-row {
  text-align: center !important;
  color: #999;
  padding: 40px 12px !important;
}

/* 分页 */
.pagination {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 0 0;
  font-size: 13px;
  color: #666;
  flex-shrink: 0;
}

.pagination-total {
  color: #999;
}

.pagination-pages {
  display: flex;
  align-items: center;
  gap: 4px;
}

.page-btn {
  min-width: 28px;
  height: 28px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
  font-size: 13px;
  color: #333;
  transition: all 0.2s;
}

.page-btn:hover:not(:disabled):not(.active) {
  color: #1890ff;
  border-color: #1890ff;
}

.page-btn.active {
  background: #1890ff;
  color: #fff;
  border-color: #1890ff;
}

.page-btn:disabled {
  cursor: not-allowed;
  opacity: 0.4;
}

.page-ellipsis {
  padding: 0 4px;
  color: #999;
}

.pagination-size select {
  height: 28px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  padding: 0 4px;
  font-size: 13px;
  outline: none;
}

.goto-input {
  width: 48px;
  height: 28px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  text-align: center;
  font-size: 13px;
  outline: none;
  margin: 0 4px;
}

.goto-input:focus {
  border-color: #1890ff;
}

/* 加载遮罩 */
.loading-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.6);
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.loading-box {
  background: rgba(0, 0, 0, 0.75);
  border-radius: 8px;
  padding: 24px 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.2);
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid rgba(255, 255, 255, 0.25);
  border-top-color: #fff;
  border-radius: 50%;
  animation: loading-spin 0.8s linear infinite;
}

.loading-text {
  color: #fff;
  font-size: 14px;
  line-height: 1.4;
}

@keyframes loading-spin {
  to {
    transform: rotate(360deg);
  }
}

/* 弹窗遮罩 */
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.35);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-container {
  background: #fff;
  border-radius: 8px;
  width: 420px;
  max-width: 90vw;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.15);
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1a1a2e;
}

.modal-close {
  background: none;
  border: none;
  font-size: 20px;
  color: #999;
  cursor: pointer;
  line-height: 1;
  padding: 4px;
  transition: color 0.2s;
}

.modal-close:hover {
  color: #333;
}

.modal-body {
  padding: 20px 24px;
}

.modal-tip {
  margin: 0 0 16px;
  font-size: 14px;
  color: #666;
}

.modal-tip strong {
  color: #333;
}

/* 身份选择卡片 */
.role-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.role-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border: 2px solid #e8ecf1;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  user-select: none;
}

.role-card:hover {
  border-color: #b3d8ff;
  background: #f8fbff;
}

.role-card.selected {
  border-color: #1890ff;
  background: #e6f7ff;
}

.role-icon {
  font-size: 28px;
  flex-shrink: 0;
  width: 40px;
  text-align: center;
}

.role-info {
  flex: 1;
}

.role-name {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin-bottom: 2px;
}

.role-desc {
  font-size: 12px;
  color: #999;
}

.role-radio {
  flex-shrink: 0;
}

.radio-dot {
  display: inline-block;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid #d9d9d9;
  background: #fff;
  transition: all 0.2s;
  position: relative;
}

.radio-dot.checked {
  border-color: #1890ff;
}

.radio-dot.checked::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #1890ff;
}

/* 弹窗底部 */
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 24px 16px;
}

/* 弹窗动画 */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-active .modal-container,
.modal-leave-active .modal-container {
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-container,
.modal-leave-to .modal-container {
  transform: scale(0.95) translateY(-10px);
  opacity: 0;
}
</style>

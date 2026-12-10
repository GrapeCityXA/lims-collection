<template>
  <div class="batch-export">
    <!-- 搜索区域 -->
    <div class="search-bar">
      <div class="search-fields">
        <div class="search-item">
          <label>报告状态</label>
          <select v-model="searchForm.status">
            <option value="">全部</option>
            <option value="报告编制">报告编制</option>
            <option value="审核中">审核中</option>
            <option value="已完成">已完成</option>
          </select>
        </div>
        <div class="search-item">
          <label>设备号</label>
          <input v-model="searchForm.deviceNo" placeholder="请输入" />
        </div>
        <div class="search-item">
          <label>使用单位</label>
          <input v-model="searchForm.unit" placeholder="请输入" />
        </div>
        <button class="btn btn-primary" @click="handleSearch">搜索</button>
        <button class="btn btn-default" @click="handleReset">重置</button>
        <div class="search-spacer"></div>
        <button class="btn btn-guide" @click="handleStartGuide">使用引导</button>
        <button class="btn btn-primary btn-batch-download" :disabled="selectedIds.length === 0 || isDownloading" @click="handleBatchDownload">
          批量下载<template v-if="selectedIds.length > 0">（已选 {{ selectedIds.length }} 项）</template>
        </button>
        <span v-if="isDownloading" class="download-indicator">
          <span class="download-spinner"></span>
          正在处理中...
        </span>
      </div>
    </div>

    <!-- 表格 -->
    <div class="table-wrapper">
      <table class="data-table">
        <thead>
          <tr>
            <th class="col-checkbox">
              <input type="checkbox" :checked="isAllSelected" @change="toggleSelectAll" />
            </th>
            <th class="col-index">序号</th>
            <th class="col-device">设备号</th>
            <th class="col-code">识别码</th>
            <th class="col-name">报告名称</th>
            <th class="col-submit">资料提交</th>
            <th class="col-dept">检验科室</th>
            <th class="col-type">业务类型</th>
            <th class="col-date">检验日期</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in pagedData" :key="row.id" :class="{ selected: selectedIds.includes(row.id) }">
            <td class="col-checkbox">
              <input type="checkbox" :value="row.id" v-model="selectedIds" />
            </td>
            <td class="col-index">{{ row.index }}</td>
            <td>{{ row.deviceNo }}</td>
            <td>{{ row.code }}</td>
            <td class="col-name">{{ row.reportName }}</td>
            <td>
              <span :class="['submit-tag', row.submitted ? 'submitted' : 'not-submitted']">
                {{ row.submitted ? '已提交' : '未提交' }}
              </span>
            </td>
            <td>{{ row.department }}</td>
            <td>{{ row.businessType }}</td>
            <td>{{ row.inspectionDate }}</td>
          </tr>
          <tr v-if="pagedData.length === 0">
            <td colspan="9" class="empty-row">暂无数据</td>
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
  </div>
  <GithubLink path="src/views/BatchExport" />
</template>

<script>
import { startGuide } from '../../guide'
import { API_BASE } from '../../config'

const MOCK_DATA = generateMockData()

function generateMockData() {
  const businessTypes = ['安装监检', '定期检验', '首次检验', '监督检验']
  const departments = ['检验一科', '检验二科', '检验三科', '检验四科', '检验五科', '检验六科']
  const statuses = ['报告编制', '审核中', '已完成']
  const rows = []
  for (let i = 1; i <= 80; i++) {
    rows.push({
      id: i,
      index: i,
      deviceNo: 'T' + String(Math.floor(Math.random() * 900000 + 100000)),
      code: 'TD' + String(Math.floor(Math.random() * 90000 + 10000)),
      reportName: i % 7 === 1
        ? '[V-2][主][进度]自动扶梯与自动人行道监检'
        : '[V-6][主]曳引式电梯定检',
      submitted: Math.random() > 0.7,
      department: departments[Math.floor(Math.random() * departments.length)],
      businessType: businessTypes[Math.floor(Math.random() * businessTypes.length)],
      inspectionDate: Math.random() > 0.5 ? '未出' : '2025-0' + (Math.floor(Math.random() * 9) + 1) + '-' + String(Math.floor(Math.random() * 28) + 1).padStart(2, '0'),
      status: statuses[Math.floor(Math.random() * statuses.length)],
      unit: ['XX医院', 'YY商场', 'ZZ物业', 'AA大厦', 'BB中心'][Math.floor(Math.random() * 5)],
    })
  }
  return rows
}

export default {
  name: 'BatchExport',
  data() {
    return {
      searchForm: {
        status: '',
        deviceNo: '',
        unit: '',
      },
      selectedIds: [],
      currentPage: 1,
      pageSize: 20,
      gotoPage: null,
      tableData: MOCK_DATA,
      isDownloading: false,
    }
  },
  computed: {
    filteredData() {
      return this.tableData.filter(row => {
        if (this.searchForm.status && row.status !== this.searchForm.status) return false
        if (this.searchForm.deviceNo && !row.deviceNo.includes(this.searchForm.deviceNo)) return false
        if (this.searchForm.unit && !row.unit.includes(this.searchForm.unit)) return false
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
    isAllSelected() {
      if (this.pagedData.length === 0) return false
      return this.pagedData.every(row => this.selectedIds.includes(row.id))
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
      this.selectedIds = this.selectedIds.filter(id =>
        this.filteredData.some(row => row.id === id)
      )
    },
    pageSize() {
      this.currentPage = 1
    },
  },
  methods: {
    handleSearch() {
      // searchForm changes are reactive, filteredData auto-updates
    },
    handleStartGuide() {
      startGuide('batchExport')
    },
    handleReset() {
      this.searchForm.status = ''
      this.searchForm.deviceNo = ''
      this.searchForm.unit = ''
    },
    toggleSelectAll(e) {
      if (e.target.checked) {
        const currentIds = this.pagedData.map(row => row.id)
        const merged = new Set([...this.selectedIds, ...currentIds])
        this.selectedIds = [...merged]
      } else {
        const currentIds = new Set(this.pagedData.map(row => row.id))
        this.selectedIds = this.selectedIds.filter(id => !currentIds.has(id))
      }
    },
    async handleBatchDownload() {
      this.isDownloading = true
      try {
        const res = await fetch(`${API_BASE}/report/batch-export`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids: this.selectedIds }),
        })
        if (!res.ok) throw new Error(res.statusText)
        const blob = await res.blob()
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'reports.zip'
        a.click()
        URL.revokeObjectURL(url)
      } catch (e) {
        alert('批量导出失败：' + e.message)
      } finally {
        this.isDownloading = false
      }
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
.batch-export {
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

.search-spacer {
  flex: 1;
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
}

.btn-guide:hover {
  background: #e6f7ff;
}

.btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.btn-primary:disabled {
  background: #1890ff;
  border-color: #1890ff;
}

.download-indicator {
  display: inline-flex;
  align-items: center;
  height: 32px;
  gap: 6px;
  color: #1890ff;
  font-size: 13px;
}

.download-spinner {
  display: inline-block;
  width: 14px;
  height: 14px;
  border: 2px solid #1890ff;
  border-top-color: transparent;
  border-radius: 50%;
  animation: download-spin 0.8s linear infinite;
}

@keyframes download-spin {
  to {
    transform: rotate(360deg);
  }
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

.data-table tbody tr.selected {
  background: #e6f7ff;
}

.col-checkbox {
  width: 40px;
  text-align: center !important;
}

.col-index {
  width: 56px;
  text-align: center !important;
}

.col-device {
  width: 100px;
}

.col-code {
  width: 100px;
}

.col-name {
  max-width: 200px;
}

.col-submit {
  width: 80px;
  text-align: center !important;
}

.col-dept {
  width: 120px;
}

.col-type {
  width: 100px;
}

.col-date {
  width: 100px;
}

.submit-tag {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 3px;
}

.submit-tag.submitted {
  color: #52c41a;
  background: #f6ffed;
}

.submit-tag.not-submitted {
  color: #999;
  background: #f5f5f5;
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
</style>

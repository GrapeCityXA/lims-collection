<template>
  <div class="home-page">
    <SiteHeader />
    <div class="home">
      <header class="header">
        <h1>LIMS Demo 汇总</h1>
        <p class="subtitle">基于 SpreadJS 的实验室信息管理系统示例</p>
      </header>
      <div class="demo-grid">
        <router-link v-for="demo in demos" :key="demo.path" :to="demo.path" class="demo-card" target="_blank">
          <div class="demo-icon">{{ demo.icon }}</div>
          <h2>{{ demo.title }}</h2>
          <p>{{ demo.description }}</p>
        </router-link>
      </div>
    </div>
    <GithubLink />
  </div>
</template>

<script>
import SiteHeader from './SiteHeader.vue'

export default {
  name: 'Home',
  components: { SiteHeader },
  data() {
    return {
      demos: [
        {
          path: '/data-validation',
          title: '数据校验',
          icon: '✅',
          description: '对录入数据进行有效性校验，确保数据准确性和合规性',
        },
        {
          path: '/audit-trail',
          title: '操作留痕',
          icon: '📝',
          description: '记录所有操作变更历史，满足审计追踪要求',
        },
        {
          path: '/batch-export',
          title: '批量导出',
          icon: '📦',
          description: '支持批量导出报告和数据文件',
        },
        {
          path: '/custom-formula',
          title: '自定义公式（修约）',
          icon: '🔢',
          description: '使用自定义公式实现数值修约规则',
        },
        {
          path: '/permission-management',
          title: '权限管理',
          icon: '🔒',
          description: '基于角色的单元格级权限控制',
        },
        {
          path: '/table-header-repeat',
          title: '重复表格标题行',
          icon: '📋',
          description: '打印时自动按分页情况重复插入多段表格标题行',
        },
      ],
    }
  },
}
</script>

<style scoped>
.home-page {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.home {
  flex: 1;
  min-height: 0;
  overflow: auto;
  background: linear-gradient(180deg, #f0f4f8 0%, #e8edf3 100%);
  box-shadow: inset 0 1px 0 rgba(0, 0, 0, 0.06);
  padding: 60px 24px;
  box-sizing: border-box;
}

.header {
  text-align: center;
  margin-bottom: 48px;
  max-width: 1000px;
  margin-left: auto;
  margin-right: auto;
}

.header h1 {
  font-size: 32px;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 8px;
}

.subtitle {
  font-size: 16px;
  color: #666;
}

.demo-grid {
  max-width: 1000px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

@media (max-width: 900px) {
  .demo-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 600px) {
  .demo-grid {
    grid-template-columns: 1fr;
  }
}

.demo-card {
  background: #fff;
  border-radius: 12px;
  padding: 32px 24px;
  text-decoration: none;
  color: inherit;
  border: 1px solid #e8ecf1;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: transform 0.2s, box-shadow 0.2s;
}

.demo-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.demo-icon {
  font-size: 36px;
  margin-bottom: 16px;
}

.demo-card h2 {
  font-size: 20px;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 8px;
}

.demo-card p {
  font-size: 14px;
  color: #888;
  line-height: 1.5;
}
</style>

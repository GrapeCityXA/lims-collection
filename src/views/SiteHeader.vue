<template>
  <!-- SpreadJS 官网通用头部，复制自 _shared/site-header/site-header.html，请勿修改结构、文案与类名 -->
  <header class="site-header">
    <a class="site-logo" href="https://www.grapecity.com.cn/developer/spreadjs" target="_blank"
      rel="noopener noreferrer" aria-label="SpreadJS 产品首页">
      <img :src="logoUrl" alt="SpreadJS">
    </a>
    <nav class="site-nav" aria-label="SpreadJS 相关站点">
      <a href="https://www.grapecity.com.cn/developer/spreadjs" target="_blank" rel="noopener noreferrer">产品首页</a>
      <a class="is-active" href="https://www.grapecity.com.cn/developer/spreadjs/demo" target="_blank"
        rel="noopener noreferrer" aria-current="page">在线 Demo</a>
      <a href="https://demo.grapecity.com.cn/spreadjs/help/docs/" target="_blank" rel="noopener noreferrer">产品文档</a>
      <a href="https://demo.grapecity.com.cn/spreadjs/help/api/" target="_blank" rel="noopener noreferrer">API 参考</a>
      <a href="https://gcdn.grapecity.com.cn/showforum-230-1.html" target="_blank" rel="noopener noreferrer">技术社区</a>
    </nav>
    <div class="site-actions">
      <a class="site-cta is-primary" href="https://www.grapecity.com.cn/applyonline" target="_blank"
        rel="noopener noreferrer">预约技术顾问</a>
      <a class="site-cta" href="https://www.grapecity.com.cn/developer/spreadjs/download" target="_blank"
        rel="noopener noreferrer">立即试用</a>
    </div>
  </header>
</template>

<script>
export default {
  name: 'SiteHeader',
  data() {
    return {
      // public/spjs_logo.png 会原样复制到 dist 根目录，按 base 拼接保证子路径部署可用
      logoUrl: import.meta.env.BASE_URL + 'spjs_logo.png',
    }
  },
}
</script>

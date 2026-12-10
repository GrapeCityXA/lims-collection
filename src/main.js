import './assets/fonts.css'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

import "@grapecity-software/spread-sheets-designer-resources-cn"
import { GcSpreadSheets } from '@grapecity-software/spread-sheets-vue'
import DesignerModule from "@grapecity-software/spread-sheets-designer-vue"
import GithubLink from './components/GithubLink/index.vue'

// CJS interop: the designer-vue package uses module.exports, so Vite wraps it
// The actual Vue component may be nested under .default
const Designer = DesignerModule.default || DesignerModule

const app = createApp(App)
app.component('gc-spread-sheets', GcSpreadSheets)
app.component('gc-spread-sheets-designer', Designer)
app.component('GithubLink', GithubLink)

app.use(router)
app.mount('#app')

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

import "@grapecity-software/spread-sheets-designer-resources-cn"
import { GcSpreadSheets } from '@grapecity-software/spread-sheets-vue'
import Designer from "@grapecity-software/spread-sheets-designer-vue"

const app = createApp(App)
app.component('gc-spread-sheets', GcSpreadSheets)
app.component('gc-spread-sheets-designer', Designer)

app.use(router)
app.mount('#app')


import { createApp } from 'vue'
import Antd from 'ant-design-vue'; // 引入 ant-design-vue 组件库
import { createPinia } from 'pinia'

import App from './App.vue'

import 'ant-design-vue/dist/reset.css'; // 引入 ant-design-vue 样式
import '@/access'
import VueCropper from 'vue-cropper';
import 'vue-cropper/dist/index.css'
import router from './router'

const app = createApp(App)

app.use(createPinia())
app.use(VueCropper)
app.use(router)

app.use(Antd).mount('#app')

import { createRouter, createWebHistory } from 'vue-router'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/table' },
    { path: '/table', component: () => import('@/views/Table.vue') },
    { path: '/form', component: () => import('@/views/Form.vue') },
    { path: '/file', component: () => import('@/views/File.vue') },
    { path: '/select', component: () => import('@/views/Select.vue') },
    // 其余菜单暂无页面，命中时渲染空内容
    { path: '/:pathMatch(.*)*', component: { render: () => null } },
  ],
})

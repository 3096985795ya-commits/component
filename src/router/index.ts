import { createRouter, createWebHistory } from 'vue-router'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/table' },
    { path: '/table', component: () => import('@/views/Table.vue') },
    // 表单页：/form 暂未提交（组件在 ignore 里），上线时再放开下一行
    // { path: '/form', component: () => import('@/views/Form.vue') },
    // 其余菜单暂无页面，命中时渲染空内容
    { path: '/:pathMatch(.*)*', component: { render: () => null } },
  ],
})

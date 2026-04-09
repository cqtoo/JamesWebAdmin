import Vue from 'vue'
import VueRouter from 'vue-router'

Vue.use(VueRouter)

const routes = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/Dashboard.vue'),
    meta: { title: '仪表盘', icon: 'el-icon-odometer' }
  },
  {
    path: '/domains',
    name: 'Domains',
    component: () => import('@/views/domains/Index.vue'),
    meta: { title: '域名管理', icon: 'el-icon-connection' }
  },
  {
    path: '/users',
    name: 'Users',
    component: () => import('@/views/users/Index.vue'),
    meta: { title: '用户管理', icon: 'el-icon-user' }
  },
  {
    path: '/users/:username/mailboxes',
    name: 'UserMailboxes',
    component: () => import('@/views/users/Mailboxes.vue'),
    meta: { title: '邮箱管理', hidden: true }
  },
  {
    path: '/mail-queues',
    name: 'MailQueues',
    component: () => import('@/views/mailQueues/Index.vue'),
    meta: { title: '邮件队列', icon: 'el-icon-message' }
  },
  {
    path: '/health',
    name: 'Health',
    component: () => import('@/views/Health.vue'),
    meta: { title: '健康检查', icon: 'el-icon-monitor' }
  }
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})

export default router

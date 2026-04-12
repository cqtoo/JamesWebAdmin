import Vue from 'vue'
import VueRouter from 'vue-router'

Vue.use(VueRouter)

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录', requiresAuth: false }
  },
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/Dashboard.vue'),
    meta: { title: '仪表盘', icon: 'el-icon-odometer', requiresAuth: true }
  },
  {
    path: '/domains',
    name: 'Domains',
    component: () => import('@/views/domains/Index.vue'),
    meta: { title: '域名管理', icon: 'el-icon-connection', requiresAuth: true }
  },
  {
    path: '/users',
    name: 'Users',
    component: () => import('@/views/users/Index.vue'),
    meta: { title: '用户管理', icon: 'el-icon-user', requiresAuth: true }
  },
  {
    path: '/users/:username/mailboxes',
    name: 'UserMailboxes',
    component: () => import('@/views/users/Mailboxes.vue'),
    meta: { title: '邮箱管理', hidden: true, requiresAuth: true }
  },
  {
    path: '/mail-queues',
    name: 'MailQueues',
    component: () => import('@/views/mailQueues/Index.vue'),
    meta: { title: '邮件队列', icon: 'el-icon-message', requiresAuth: true }
  },
  {
    path: '/health',
    name: 'Health',
    component: () => import('@/views/Health.vue'),
    meta: { title: '健康检查', icon: 'el-icon-monitor', requiresAuth: true }
  }
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})

// 路由守卫 - 验证用户是否已登录
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('james_token')
  
  // 如果访问的是登录页面
  if (to.path === '/login') {
    if (token) {
      // 已登录，重定向到首页
      const redirectPath = from.query.redirect || '/'
      next({ path: redirectPath, replace: true })
    } else {
      // 未登录，允许访问登录页
      next()
    }
  } else {
    // 访问其他页面
    if (token) {
      // 已登录，允许访问
      next()
    } else {
      // 未登录，重定向到登录页，并记录目标路径
      next({
        path: '/login',
        query: { redirect: to.fullPath }
      })
    }
  }
})

export default router

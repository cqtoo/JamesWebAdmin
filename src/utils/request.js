const axios = require('axios').default
const NProgress = require('nprogress')
require('nprogress/nprogress.css')
const { Message } = require('element-ui')

NProgress.configure({ showSpinner: false })

const service = axios.create({
  baseURL: '/api',
  timeout: 15000
})

service.interceptors.request.use(
  config => {
    NProgress.start()
    // 添加 token 到请求头
    const token = localStorage.getItem('james_token')
    if (token) {
      // 如果是 JSESSIONID 或其他 cookie-based token，axios 会自动处理
      // 如果是 JWT token，添加到 Authorization 头
      if (!token.includes('JSESSIONID')) {
        config.headers['Authorization'] = `Bearer ${token}`
      }
    }
    return config
  },
  error => {
    NProgress.done()
    return Promise.reject(error)
  }
)

service.interceptors.response.use(
  response => {
    NProgress.done()
    return response
  },
  error => {
    NProgress.done()
    const status = error.response?.status
    const msg = error.response?.data?.message || error.message || '请求失败'
    const statusText = status ? `[${status}] ` : ''
    
    // 如果是 401 未授权错误，跳转到登录页
    if (status === 401) {
      localStorage.removeItem('james_token')
      localStorage.removeItem('james_username')
      Message({ message: '登录已过期，请重新登录', type: 'warning', duration: 2000 })
      // 延迟跳转，让用户看到提示
      setTimeout(() => {
        window.location.href = '/login'
      }, 2000)
      return Promise.reject(error)
    }
    
    Message({ message: statusText + msg, type: 'error', duration: 3000, showClose: true })
    return Promise.reject(error)
  }
)

module.exports = service

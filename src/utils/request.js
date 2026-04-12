const axios = require('axios').default
const NProgress = require('nprogress')
require('nprogress/nprogress.css')
const { Message } = require('element-ui')

NProgress.configure({ showSpinner: false })

const service = axios.create({
  baseURL: '/api',
  timeout: 15000,
  withCredentials: true // 允许携带 cookie
})

service.interceptors.request.use(
  config => {
    NProgress.start()
    // 添加 token 到请求头（如果使用 JWT）
    const token = localStorage.getItem('james_token')
    if (token && token !== 'authenticated') {
      config.headers['Authorization'] = `Bearer ${token}`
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

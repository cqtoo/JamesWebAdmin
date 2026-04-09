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
    // 如果有 JWT token 可在此处添加
    const token = localStorage.getItem('james_token')
    if (token) {
      config.headers['Authorization'] = `Basic ${token}`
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
    Message({ message: statusText + msg, type: 'error', duration: 3000, showClose: true })
    return Promise.reject(error)
  }
)

module.exports = service

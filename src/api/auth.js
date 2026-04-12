import request from '@/utils/request'

/**
 * 用户登录
 * @param {Object} data - 登录凭证
 * @param {string} data.username - 用户名
 * @param {string} data.password - 密码
 */
export function login(data) {
  // James Mail Server 使用 Basic Authentication
  // 将用户名和密码编码为 Base64
  const credentials = btoa(`${data.username}:${data.password}`)
  
  return request({
    url: '/healthcheck',
    method: 'get',
    headers: {
      'Authorization': `Basic ${credentials}`
    }
  }).then(response => {
    // 如果请求成功，保存 token
    localStorage.setItem('james_token', credentials)
    return response
  })
}

/**
 * 用户登出
 */
export function logout() {
  localStorage.removeItem('james_token')
  return Promise.resolve()
}

/**
 * 获取当前用户信息（验证 token 是否有效）
 */
export function getInfo() {
  return request({
    url: '/healthcheck',
    method: 'get'
  })
}

import request from '@/utils/request'

/**
 * 用户登录
 * @param {Object} data - 登录凭证
 * @param {string} data.username - 用户名
 * @param {string} data.password - 密码（MD5加密后的）
 * @param {string} data.captchaId - 验证码ID
 * @param {string} data.captcha - 验证码
 */
export function login(data) {
  return request({
    url: '/api/admin/auth/login',
    method: 'post',
    data: {
      username: data.username,
      password: data.password,
      captchaId: data.captchaId || '',
      captcha: data.captcha || ''
    }
  }).then(response => {
    // 登录成功后，token 通过 JSESSIONID cookie 自动管理
    // 我们只需要标记已登录状态
    localStorage.setItem('james_token', 'authenticated')
    return response
  })
}

/**
 * 获取验证码
 */
export function getCaptcha() {
  return request({
    url: '/api/admin/auth/captcha',
    method: 'get'
  })
}

/**
 * 用户登出
 */
export function logout() {
  return request({
    url: '/admin/auth/logout',
    method: 'post'
  }).finally(() => {
    localStorage.removeItem('james_token')
  })
}

/**
 * 获取当前用户信息（验证 token 是否有效）
 */
export function getInfo() {
  return request({
    url: '/admin/auth/info',
    method: 'get'
  })
}

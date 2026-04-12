<template>
  <div class="login-container">
    <el-card class="login-card" shadow="always">
      <div class="login-header">
        <i class="el-icon-s-promotion"></i>
        <h2>Email Admin</h2>
        <p>邮件服务器管理系统</p>
      </div>
      <el-form
        ref="loginForm"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
        @keyup.enter.native="handleLogin"
      >
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入用户名"
            prefix-icon="el-icon-user"
            clearable
          ></el-input>
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            prefix-icon="el-icon-lock"
            show-password
          ></el-input>
        </el-form-item>
        <el-form-item prop="captcha">
          <el-row :gutter="10">
            <el-col :span="16">
              <el-input
                v-model="loginForm.captcha"
                placeholder="请输入验证码"
                prefix-icon="el-icon-key"
                clearable
              ></el-input>
            </el-col>
            <el-col :span="8">
              <div class="captcha-image" @click="refreshCaptcha" v-loading="captchaLoading">
                <img v-if="captchaImage" :src="captchaImage" alt="验证码" />
                <span v-else>点击获取</span>
              </div>
            </el-col>
          </el-row>
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            :loading="loading"
            class="login-button"
            @click="handleLogin"
          >
            {{ loading ? '登录中...' : '登 录' }}
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import { getCaptcha } from '@/api/auth'
import md5 from 'md5'

export default {
  name: 'LoginPage',
  data() {
    return {
      loginForm: {
        username: '',
        password: '',
        captchaId: '',
        captcha: ''
      },
      loginRules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' }
        ],
        captcha: [
          { required: true, message: '请输入验证码', trigger: 'blur' }
        ]
      },
      loading: false,
      captchaLoading: false,
      captchaImage: ''
    }
  },
  created() {
    this.loadCaptcha()
  },
  methods: {
    async loadCaptcha() {
      this.captchaLoading = true
      try {
        const res = await getCaptcha()
        console.log('Captcha response:', res)
        console.log('Captcha data:', res.data)
        if(res.data){
          res.data = res.data.data
        }
        if (res.data) {
          this.loginForm.captchaId = res.data.captchaId || res.data.id
          // Handle different image formats: base64, URL, or blob
          const imageData = res.data.captchaImage || res.data.image || res.data.data
          if (imageData) {
            // If it's already a base64 string with prefix, use as is
            // Otherwise, add the data:image/png;base64, prefix
            this.captchaImage = imageData.startsWith('data:')
              ? imageData
              : `data:image/png;base64,${imageData}`
            console.log('Captcha image loaded successfully')
          } else {
            console.warn('No image data in response')
          }
        }
      } catch (error) {
        console.error('Failed to load captcha:', error)
        // 如果获取验证码失败，清空验证码字段
        this.loginForm.captchaId = ''
        this.captchaImage = ''
      } finally {
        this.captchaLoading = false
      }
    },
    refreshCaptcha() {
      this.loginForm.captcha = ''
      this.loadCaptcha()
    },
    handleLogin() {
      this.$refs.loginForm.validate(async (valid) => {
        if (!valid) return

        this.loading = true
        try {
          // MD5 加密密码
          const loginData = {
            username: this.loginForm.username.trim(),
            password: md5(this.loginForm.password),
            captchaId: this.loginForm.captchaId,
            captcha: this.loginForm.captcha
          }

          await this.$store.dispatch('login', loginData)
          this.$message.success('登录成功')
          // 延迟跳转，确保 cookie 已设置
          setTimeout(() => {
            const redirect = this.$route.query.redirect || '/'
            window.location.href = redirect
          }, 300)
        } catch (error) {
          console.error('Login failed:', error)
          // 登录失败，刷新验证码
          this.refreshCaptcha()
        } finally {
          this.loading = false
        }
      })
    }
  }
}
</script>

<style scoped>
.login-container {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-card {
  width: 420px;
  border-radius: 8px;
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-header i {
  font-size: 48px;
  color: #409EFF;
  margin-bottom: 10px;
}

.login-header h2 {
  margin: 10px 0 5px;
  color: #303133;
  font-size: 24px;
}

.login-header p {
  color: #909399;
  font-size: 14px;
  margin: 0;
}

.login-form {
  margin-top: 20px;
}

.login-button {
  width: 100%;
  height: 40px;
  font-size: 16px;
}

.captcha-image {
  height: 40px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: #f5f7fa;
}

.captcha-image:hover {
  border-color: #409EFF;
}

.captcha-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.captcha-image span {
  color: #909399;
  font-size: 12px;
}
</style>

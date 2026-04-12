const { defineConfig } = require('@vue/cli-service')

module.exports = defineConfig({
  transpileDependencies: true,
  devServer: {
    port: 8080,
    proxy: {
      '/api/admin': {
        target: process.env.VUE_APP_AUTH_API || 'http://localhost:9000',
        changeOrigin: true,
        pathRewrite: { '^/api': '' }
      },
      '/api': {
        target: process.env.VUE_APP_JAMES_API || 'http://localhost:8000',
        changeOrigin: true,
        pathRewrite: { '^/api': '' }
      }
    }
  }
})

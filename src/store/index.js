import Vue from 'vue'
import Vuex from 'vuex'
import { login, logout, getInfo } from '@/api/auth'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    sidebarCollapse: false,
    jamesApiUrl: process.env.VUE_APP_JAMES_API || '',
    token: localStorage.getItem('james_token') || '',
    username: localStorage.getItem('james_username') || ''
  },
  mutations: {
    TOGGLE_SIDEBAR(state) {
      state.sidebarCollapse = !state.sidebarCollapse
    },
    SET_TOKEN(state, token) {
      state.token = token
    },
    SET_USERNAME(state, username) {
      state.username = username
    },
    CLEAR_AUTH(state) {
      state.token = ''
      state.username = ''
    }
  },
  actions: {
    toggleSidebar({ commit }) {
      commit('TOGGLE_SIDEBAR')
    },
    // 用户登录
    async login({ commit }, userInfo) {
      try {
        const response = await login(userInfo)
        // 从响应中获取 token 或用户信息
        const token = response.data.token || localStorage.getItem('james_token')
        const username = response.data.username || userInfo.username
        
        if (token) {
          commit('SET_TOKEN', token)
        }
        commit('SET_USERNAME', username)
        localStorage.setItem('james_username', username)
        return Promise.resolve()
      } catch (error) {
        return Promise.reject(error)
      }
    },
    // 用户登出
    logout({ commit }) {
      return new Promise((resolve) => {
        logout()
        commit('CLEAR_AUTH')
        localStorage.removeItem('james_username')
        resolve()
      })
    },
    // 验证用户信息
    async getInfo({ state }) {
      if (!state.token) {
        return Promise.reject(new Error('未登录'))
      }
      try {
        const response = await getInfo()
        return Promise.resolve(response)
      } catch (error) {
        return Promise.reject(error)
      }
    }
  }
})

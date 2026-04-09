<template>
  <div id="app">
    <el-container class="app-wrapper">
      <el-aside :width="sidebarCollapse ? '64px' : '220px'" class="sidebar">
        <div class="logo">
          <i class="el-icon-s-promotion"></i>
          <span v-show="!sidebarCollapse">James Admin</span>
        </div>
        <el-menu
          :default-active="$route.path"
          :collapse="sidebarCollapse"
          router
          background-color="#001529"
          text-color="#c0c4cc"
          active-text-color="#409EFF"
        >
          <el-menu-item
            v-for="route in menuRoutes"
            :key="route.path"
            :index="route.path"
          >
            <i :class="route.meta.icon"></i>
            <span slot="title">{{ route.meta.title }}</span>
          </el-menu-item>
        </el-menu>
      </el-aside>
      <el-container>
        <el-header class="header">
          <i
            :class="sidebarCollapse ? 'el-icon-s-unfold' : 'el-icon-s-fold'"
            class="toggle-btn"
            @click="toggleSidebar"
          ></i>
          <el-breadcrumb separator="/" class="breadcrumb">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ $route.meta.title }}</el-breadcrumb-item>
          </el-breadcrumb>
        </el-header>
        <el-main class="main-content">
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import { mapState } from 'vuex'
export default {
  name: 'App',
  computed: {
    ...mapState(['sidebarCollapse']),
    menuRoutes() {
      return this.$router.options.routes.filter(r => r.meta && !r.meta.hidden)
    }
  },
  methods: {
    toggleSidebar() {
      this.$store.dispatch('toggleSidebar')
    }
  }
}
</script>

<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body, #app { height: 100%; }
.app-wrapper { height: 100vh; }
.sidebar { background-color: #001529; transition: width 0.3s; overflow: hidden; }
.logo {
  height: 60px; display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 18px; font-weight: bold; gap: 8px; background: #002140;
}
.logo i { font-size: 22px; color: #409EFF; }
.el-menu { border-right: none; }
.header {
  background: #fff; display: flex; align-items: center; gap: 16px;
  box-shadow: 0 1px 4px rgba(0,21,41,.08); padding: 0 20px;
}
.toggle-btn { font-size: 20px; cursor: pointer; color: #606266; }
.toggle-btn:hover { color: #409EFF; }
.breadcrumb { flex: 1; }
.main-content { background: #f0f2f5; padding: 20px; }
</style>

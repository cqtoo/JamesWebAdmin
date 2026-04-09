<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <el-col :span="6" v-for="card in statCards" :key="card.title">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-info">
              <div class="stat-value">{{ card.value }}</div>
              <div class="stat-title">{{ card.title }}</div>
            </div>
            <i :class="card.icon" :style="{ color: card.color }"></i>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top:20px">
      <el-col :span="12">
        <el-card header="系统健康状态" shadow="hover">
          <div v-if="healthLoading" v-loading="true" style="height:100px"></div>
          <div v-else>
            <el-tag
              v-for="(check, key) in healthChecks"
              :key="key"
              :type="check.status === 'healthy' ? 'success' : 'danger'"
              style="margin:4px"
            >
              {{ key }}: {{ check.status }}
            </el-tag>
            <div v-if="!Object.keys(healthChecks).length" class="empty-tip">暂无健康检查数据</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card header="快速操作" shadow="hover">
          <el-button type="primary" icon="el-icon-plus" @click="$router.push('/domains')">添加域名</el-button>
          <el-button type="success" icon="el-icon-user" @click="$router.push('/users')" style="margin-left:10px">添加用户</el-button>
          <el-button type="warning" icon="el-icon-message" @click="$router.push('/mail-queues')" style="margin-left:10px">查看队列</el-button>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { getDomains } from '@/api/domains'
import { getUsers } from '@/api/users'
import { getMailQueues } from '@/api/mailQueues'
import { getHealthCheck } from '@/api/health'

export default {
  name: 'DashboardPage',
  data() {
    return {
      domainCount: '-',
      userCount: '-',
      queueCount: '-',
      healthChecks: {},
      healthLoading: false
    }
  },
  computed: {
    statCards() {
      return [
        { title: '域名总数', value: this.domainCount, icon: 'el-icon-connection', color: '#409EFF' },
        { title: '用户总数', value: this.userCount, icon: 'el-icon-user', color: '#67C23A' },
        { title: '邮件队列', value: this.queueCount, icon: 'el-icon-message', color: '#E6A23C' },
        { title: '系统状态', value: '运行中', icon: 'el-icon-monitor', color: '#F56C6C' }
      ]
    }
  },
  created() {
    this.loadStats()
  },
  methods: {
    async loadStats() {
      try {
        const [domains, users, queues] = await Promise.allSettled([
          getDomains(), getUsers(), getMailQueues()
        ])
        if (domains.status === 'fulfilled') this.domainCount = domains.value.data.length
        if (users.status === 'fulfilled') this.userCount = users.value.data.length
        if (queues.status === 'fulfilled') this.queueCount = queues.value.data.length
      } catch (e) { /* ignore */ }

      this.healthLoading = true
      try {
        const res = await getHealthCheck()
        this.healthChecks = res.data.checks || {}
      } catch (e) { /* ignore */ } finally {
        this.healthLoading = false
      }
    }
  }
}
</script>

<style scoped>
.stat-card { cursor: default; }
.stat-content { display: flex; justify-content: space-between; align-items: center; }
.stat-value { font-size: 28px; font-weight: bold; color: #303133; }
.stat-title { font-size: 14px; color: #909399; margin-top: 4px; }
.stat-content i { font-size: 48px; opacity: 0.8; }
.empty-tip { color: #909399; font-size: 14px; }
</style>

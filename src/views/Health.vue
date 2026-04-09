<template>
  <div>
    <el-card>
      <div slot="header" class="card-header">
        <span>系统健康检查</span>
        <el-button size="small" icon="el-icon-refresh" :loading="loading" @click="loadHealth">刷新</el-button>
      </div>

      <div v-if="loading" v-loading="true" style="height:200px"></div>
      <div v-else>
        <el-alert
          :title="overallStatus === 'healthy' ? '系统运行正常' : '系统存在异常'"
          :type="overallStatus === 'healthy' ? 'success' : 'error'"
          :closable="false"
          show-icon
          style="margin-bottom:20px"
        />

        <el-table :data="checkList" border stripe>
          <el-table-column prop="componentName" label="组件名称" />
          <el-table-column label="状态" width="120" align="center">
            <template slot-scope="{ row }">
              <el-tag :type="row.status === 'healthy' ? 'success' : 'danger'">
                {{ row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="cause" label="原因" show-overflow-tooltip>
            <template slot-scope="{ row }">{{ row.cause || '-' }}</template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>
  </div>
</template>

<script>
import { getHealthCheck } from '@/api/health'
export default {
  name: 'HealthCheck',
  data() {
    return { loading: false, overallStatus: 'unknown', checkList: [] }
  },
  created() { this.loadHealth() },
  methods: {
    async loadHealth() {
      this.loading = true
      try {
        const res = await getHealthCheck()
        const data = res.data || {}
        this.overallStatus = data.status || 'unknown'
        const checks = data.checks || {}
        this.checkList = Object.entries(checks).map(([componentName, info]) => ({
          componentName,
          status: info.status || info,
          cause: info.cause || ''
        }))
      } catch (e) { /* ignore */ } finally { this.loading = false }
    }
  }
}
</script>

<style scoped>
.card-header { display: flex; justify-content: space-between; align-items: center; }
</style>

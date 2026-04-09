<template>
  <div>
    <el-card>
      <div slot="header" class="card-header">
        <span>邮件队列管理</span>
        <el-button size="small" icon="el-icon-refresh" @click="loadQueues">刷新</el-button>
      </div>
      <el-table :data="queues" v-loading="loading" border stripe @row-click="viewQueue">
        <el-table-column prop="name" label="队列名称" />
        <el-table-column prop="size" label="邮件数量" width="120" align="center" />
        <el-table-column label="操作" width="200" align="center">
          <template slot-scope="{ row }">
            <el-button size="mini" type="primary" @click.stop="viewQueue(row)">查看</el-button>
            <el-button size="mini" type="warning" @click.stop="handleFlush(row)">刷新队列</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog :title="`队列: ${currentQueue}`" :visible.sync="detailVisible" width="800px">
      <div style="margin-bottom:12px;display:flex;gap:8px">
        <el-input v-model="filterSender" placeholder="按发件人过滤" style="width:200px" clearable />
        <el-input v-model="filterRecipient" placeholder="按收件人过滤" style="width:200px" clearable />
        <el-button type="primary" @click="loadQueueMails">查询</el-button>
        <el-button type="danger" @click="handleDeleteMails">清除邮件</el-button>
      </div>
      <el-table :data="mails" v-loading="mailLoading" border size="small" max-height="400">
        <el-table-column prop="name" label="邮件名" show-overflow-tooltip />
        <el-table-column prop="sender" label="发件人" show-overflow-tooltip />
        <el-table-column prop="recipients" label="收件人" show-overflow-tooltip>
          <template slot-scope="{ row }">{{ (row.recipients || []).join(', ') }}</template>
        </el-table-column>
        <el-table-column prop="state" label="状态" width="100" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script>
import { getMailQueues, getMailQueueDetails, listMailsInQueue, deleteMailsInQueue, flushMailQueue } from '@/api/mailQueues'
export default {
  name: 'MailQueues',
  data() {
    return {
      queues: [], loading: false,
      detailVisible: false, currentQueue: '',
      mails: [], mailLoading: false,
      filterSender: '', filterRecipient: ''
    }
  },
  created() { this.loadQueues() },
  methods: {
    async loadQueues() {
      this.loading = true
      try {
        const res = await getMailQueues()
        const names = res.data || []
        const details = await Promise.allSettled(names.map(n => getMailQueueDetails(n)))
        this.queues = names.map((name, i) => ({
          name,
          size: details[i].status === 'fulfilled' ? details[i].value.data.size : '-'
        }))
      } catch (e) { /* ignore */ } finally { this.loading = false }
    },
    async viewQueue(row) {
      this.currentQueue = row.name
      this.detailVisible = true
      this.loadQueueMails()
    },
    async loadQueueMails() {
      this.mailLoading = true
      try {
        const params = {}
        if (this.filterSender) params.sender = this.filterSender
        if (this.filterRecipient) params.recipient = this.filterRecipient
        const res = await listMailsInQueue(this.currentQueue, params)
        this.mails = res.data || []
      } catch (e) { /* ignore */ } finally { this.mailLoading = false }
    },
    handleFlush(row) {
      this.$confirm(`确定刷新队列 "${row.name}" 吗？`, '提示', { type: 'warning' })
        .then(async () => {
          try {
            await flushMailQueue(row.name, { delayed: false })
            this.$message.success('队列刷新成功')
            this.loadQueues()
          } catch (e) { /* ignore */ }
        }).catch(() => {})
    },
    handleDeleteMails() {
      this.$confirm('确定清除当前过滤条件下的邮件吗？', '提示', { type: 'warning' })
        .then(async () => {
          try {
            const params = {}
            if (this.filterSender) params.sender = this.filterSender
            if (this.filterRecipient) params.recipient = this.filterRecipient
            await deleteMailsInQueue(this.currentQueue, params)
            this.$message.success('邮件已清除')
            this.loadQueueMails()
          } catch (e) { /* ignore */ }
        }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.card-header { display: flex; justify-content: space-between; align-items: center; }
</style>

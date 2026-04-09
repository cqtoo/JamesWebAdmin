<template>
  <div>
    <el-card>
      <div slot="header" class="card-header">
        <span>{{ username }} 的邮箱</span>
        <div>
          <el-button size="small" @click="$router.back()">返回</el-button>
          <el-button type="primary" size="small" icon="el-icon-plus" @click="showAddDialog">创建邮箱</el-button>
        </div>
      </div>
      <el-table :data="mailboxes" v-loading="loading" border stripe>
        <el-table-column prop="mailboxName" label="邮箱名称" />
        <el-table-column label="操作" width="120" align="center">
          <template slot-scope="{ row }">
            <el-button size="mini" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    <el-dialog title="创建邮箱" :visible.sync="addDialogVisible" width="420px">
      <el-form :model="form" :rules="rules" ref="form" label-width="80px">
        <el-form-item label="邮箱名" prop="mailbox">
          <el-input v-model="form.mailbox" placeholder="例如: INBOX.Sent" />
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="addDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleAdd">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getUserMailboxes, createUserMailbox, deleteUserMailbox } from '@/api/users'
export default {
  name: 'UserMailboxes',
  data() {
    return {
      username: this.$route.params.username,
      mailboxes: [], loading: false,
      addDialogVisible: false, submitting: false,
      form: { mailbox: '' },
      rules: { mailbox: [{ required: true, message: '请输入邮箱名', trigger: 'blur' }] }
    }
  },
  created() { this.loadMailboxes() },
  methods: {
    async loadMailboxes() {
      this.loading = true
      try {
        const res = await getUserMailboxes(this.username)
        this.mailboxes = (res.data || []).map(m => ({ mailboxName: m.mailboxName || m }))
      } catch (e) { /* ignore */ } finally { this.loading = false }
    },
    showAddDialog() {
      this.form.mailbox = ''
      this.addDialogVisible = true
      this.$nextTick(() => this.$refs.form.clearValidate())
    },
    handleAdd() {
      this.$refs.form.validate(async valid => {
        if (!valid) return
        this.submitting = true
        try {
          await createUserMailbox(this.username, this.form.mailbox)
          this.$message.success('邮箱创建成功')
          this.addDialogVisible = false
          this.loadMailboxes()
        } catch (e) { /* ignore */ } finally { this.submitting = false }
      })
    },
    handleDelete(row) {
      this.$confirm(`确定删除邮箱 "${row.mailboxName}" 吗？`, '提示', { type: 'warning' })
        .then(async () => {
          try {
            await deleteUserMailbox(this.username, row.mailboxName)
            this.$message.success('删除成功')
            this.loadMailboxes()
          } catch (e) { /* ignore */ }
        }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.card-header { display: flex; justify-content: space-between; align-items: center; }
</style>

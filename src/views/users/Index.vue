<template>
  <div>
    <el-card>
      <div slot="header" class="card-header">
        <span>用户管理</span>
        <el-button type="primary" size="small" icon="el-icon-plus" @click="showAddDialog">添加用户</el-button>
      </div>
      <el-input v-model="search" placeholder="搜索用户名" prefix-icon="el-icon-search"
        style="width:260px;margin-bottom:16px" clearable />
      <el-table :data="filteredUsers" v-loading="loading" border stripe>
        <el-table-column prop="username" label="用户名" />
        <el-table-column label="操作" width="260" align="center">
          <template slot-scope="{ row }">
            <el-button size="mini" type="primary" @click="viewMailboxes(row)">邮箱</el-button>
            <el-button size="mini" type="warning" @click="showPasswordDialog(row)">改密</el-button>
            <el-button size="mini" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    <el-dialog title="添加用户" :visible.sync="addDialogVisible" width="420px">
      <el-form :model="form" :rules="rules" ref="addForm" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="user@example.com" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" show-password />
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="addDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleAdd">确定</el-button>
      </div>
    </el-dialog>
    <el-dialog title="修改密码" :visible.sync="pwdDialogVisible" width="420px">
      <el-form :model="pwdForm" :rules="pwdRules" ref="pwdForm" label-width="80px">
        <el-form-item label="用户名"><span>{{ pwdForm.username }}</span></el-form-item>
        <el-form-item label="新密码" prop="password">
          <el-input v-model="pwdForm.password" type="password" show-password />
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="pwdDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleUpdatePassword">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getUsers, createUser, deleteUser, updateUserPassword } from '@/api/users'
export default {
  name: 'UserList',
  data() {
    return {
      users: [], loading: false, search: '',
      addDialogVisible: false, pwdDialogVisible: false, submitting: false,
      form: { username: '', password: '' },
      pwdForm: { username: '', password: '' },
      rules: {
        username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
        password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
      },
      pwdRules: { password: [{ required: true, message: '请输入新密码', trigger: 'blur' }] }
    }
  },
  computed: {
    filteredUsers() {
      if (!this.search) return this.users
      return this.users.filter(u => u.username.includes(this.search))
    }
  },
  created() { this.loadUsers() },
  methods: {
    async loadUsers() {
      this.loading = true
      try {
        const res = await getUsers()
        this.users = (res.data || []).map(u => ({ username: u.username || u }))
      } catch (e) { /* ignore */ } finally { this.loading = false }
    },
    showAddDialog() {
      this.form = { username: '', password: '' }
      this.addDialogVisible = true
      this.$nextTick(() => this.$refs.addForm.clearValidate())
    },
    handleAdd() {
      this.$refs.addForm.validate(async valid => {
        if (!valid) return
        this.submitting = true
        try {
          await createUser(this.form.username, this.form.password)
          this.$message.success('用户创建成功')
          this.addDialogVisible = false
          this.loadUsers()
        } catch (e) { /* ignore */ } finally { this.submitting = false }
      })
    },
    handleDelete(row) {
      this.$confirm(`确定删除用户 "${row.username}" 吗？`, '提示', { type: 'warning' })
        .then(async () => {
          try {
            await deleteUser(row.username)
            this.$message.success('删除成功')
            this.loadUsers()
          } catch (e) { /* ignore */ }
        }).catch(() => {})
    },
    showPasswordDialog(row) {
      this.pwdForm = { username: row.username, password: '' }
      this.pwdDialogVisible = true
      this.$nextTick(() => this.$refs.pwdForm.clearValidate())
    },
    handleUpdatePassword() {
      this.$refs.pwdForm.validate(async valid => {
        if (!valid) return
        this.submitting = true
        try {
          await updateUserPassword(this.pwdForm.username, this.pwdForm.password)
          this.$message.success('密码修改成功')
          this.pwdDialogVisible = false
        } catch (e) { /* ignore */ } finally { this.submitting = false }
      })
    },
    viewMailboxes(row) { this.$router.push(`/users/${row.username}/mailboxes`) }
  }
}
</script>

<style scoped>
.card-header { display: flex; justify-content: space-between; align-items: center; }
</style>

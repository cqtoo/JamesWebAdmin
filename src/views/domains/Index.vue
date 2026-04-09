<template>
  <div>
    <el-card>
      <div slot="header" class="card-header">
        <span>域名管理</span>
        <el-button type="primary" size="small" icon="el-icon-plus" @click="showAddDialog">添加域名</el-button>
      </div>

      <el-table :data="domains" v-loading="loading" border stripe>
        <el-table-column prop="domainName" label="域名" />
        <el-table-column label="操作" width="200" align="center">
          <template slot-scope="{ row }">
            <el-button size="mini" type="info" @click="viewAliases(row)">别名</el-button>
            <el-button size="mini" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 添加域名 -->
    <el-dialog title="添加域名" :visible.sync="addDialogVisible" width="400px">
      <el-form :model="form" :rules="rules" ref="form" label-width="80px">
        <el-form-item label="域名" prop="domain">
          <el-input v-model="form.domain" placeholder="例如: example.com" />
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="addDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleAdd">确定</el-button>
      </div>
    </el-dialog>

    <!-- 域名别名 -->
    <el-dialog :title="`${currentDomain} 的别名`" :visible.sync="aliasDialogVisible" width="500px">
      <div style="margin-bottom:12px">
        <el-input
          v-model="newAlias"
          placeholder="输入别名域名"
          style="width:300px"
          @keyup.enter.native="handleAddAlias"
        />
        <el-button type="primary" style="margin-left:8px" @click="handleAddAlias">添加</el-button>
      </div>
      <el-table :data="aliases" v-loading="aliasLoading" border size="small">
        <el-table-column prop="source" label="别名" />
        <el-table-column label="操作" width="80" align="center">
          <template slot-scope="{ row }">
            <el-button size="mini" type="danger" @click="handleRemoveAlias(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script>
import { getDomains, createDomain, deleteDomain, getDomainAliases, addDomainAlias, removeDomainAlias } from '@/api/domains'

export default {
  name: 'DomainList',
  data() {
    return {
      domains: [],
      loading: false,
      addDialogVisible: false,
      submitting: false,
      form: { domain: '' },
      rules: {
        domain: [{ required: true, message: '请输入域名', trigger: 'blur' }]
      },
      aliasDialogVisible: false,
      currentDomain: '',
      aliases: [],
      aliasLoading: false,
      newAlias: ''
    }
  },
  created() {
    this.loadDomains()
  },
  methods: {
    async loadDomains() {
      this.loading = true
      try {
        const res = await getDomains()
        this.domains = (res.data || []).map(d => ({ domainName: d }))
      } catch (e) { /* toast already shown */ } finally {
        this.loading = false
      }
    },
    showAddDialog() {
      this.form.domain = ''
      this.addDialogVisible = true
      this.$nextTick(() => this.$refs.form.clearValidate())
    },
    handleAdd() {
      this.$refs.form.validate(async valid => {
        if (!valid) return
        this.submitting = true
        try {
          await createDomain(this.form.domain)
          this.$message.success('域名添加成功')
          this.addDialogVisible = false
          this.loadDomains()
        } catch (e) { /* ignore */ } finally {
          this.submitting = false
        }
      })
    },
    handleDelete(row) {
      this.$confirm(`确定删除域名 "${row.domainName}" 吗？`, '提示', { type: 'warning' })
        .then(async () => {
          try {
            await deleteDomain(row.domainName)
            this.$message.success('删除成功')
            this.loadDomains()
          } catch (e) { /* ignore */ }
        }).catch(() => {})
    },
    async viewAliases(row) {
      this.currentDomain = row.domainName
      this.aliasDialogVisible = true
      this.aliasLoading = true
      try {
        const res = await getDomainAliases(row.domainName)
        this.aliases = res.data || []
      } catch (e) { /* ignore */ } finally {
        this.aliasLoading = false
      }
    },
    async handleAddAlias() {
      if (!this.newAlias) return
      try {
        await addDomainAlias(this.currentDomain, this.newAlias)
        this.$message.success('别名添加成功')
        this.newAlias = ''
        this.viewAliases({ domainName: this.currentDomain })
      } catch (e) { /* ignore */ }
    },
    async handleRemoveAlias(row) {
      try {
        await removeDomainAlias(this.currentDomain, row.source)
        this.$message.success('删除成功')
        this.viewAliases({ domainName: this.currentDomain })
      } catch (e) { /* ignore */ }
    }
  }
}
</script>

<style scoped>
.card-header { display: flex; justify-content: space-between; align-items: center; }
</style>

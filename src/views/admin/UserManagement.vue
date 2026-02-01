<template>
  <div class="user-management">
    <el-card class="users-card">
      <template #header>
        <div class="card-header">
          <span>用户管理</span>
          <el-button type="primary" @click="openAddUserDialog" class="add-btn">
            <i class="el-icon-plus"></i>
            <span>添加用户</span>
          </el-button>
        </div>
      </template>
      
      <el-input
        v-model="searchQuery"
        placeholder="搜索用户名"
        prefix-icon="Search"
        class="search-input"
      />
      
      <el-table :data="filteredUsers" style="width: 100%">
        <el-table-column prop="id" label="用户ID" width="180" />
        <el-table-column prop="username" label="用户名" width="150" />
        <el-table-column prop="balance" label="余额" width="120">
          <template #default="scope">
            <el-tag type="success">{{ scope.row.balance }}元</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="注册时间" width="200" />
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button
              type="primary"
              size="small"
              @click="openRechargeDialog(scope.row)"
              class="action-btn"
            >
              充值
            </el-button>
            <el-button
              type="warning"
              size="small"
              @click="openEditUserDialog(scope.row)"
              class="action-btn"
            >
              编辑
            </el-button>
            <el-button
              type="danger"
              size="small"
              @click="deleteUser(scope.row.id)"
              class="action-btn"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div v-if="filteredUsers.length === 0" class="empty-users">
        <el-empty description="暂无用户数据" />
      </div>
    </el-card>

    <!-- 添加用户对话框 -->
    <el-dialog
      v-model="dialogVisible.add"
      title="添加用户"
      width="500px"
    >
      <el-form :model="addUserForm" :rules="addUserRules" ref="addUserFormRef" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="addUserForm.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="addUserForm.password" type="password" placeholder="请输入密码" show-password />
        </el-form-item>
        <el-form-item label="初始余额" prop="balance">
          <el-input-number v-model="addUserForm.balance" :min="0" :max="1000" :step="10" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible.add = false">取消</el-button>
          <el-button type="primary" @click="addUser">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 编辑用户对话框 -->
    <el-dialog
      v-model="dialogVisible.edit"
      title="编辑用户"
      width="500px"
    >
      <el-form :model="editUserForm" :rules="editUserRules" ref="editUserFormRef" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="editUserForm.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="editUserForm.password" type="password" placeholder="请输入密码（留空则不修改）" show-password />
        </el-form-item>
        <el-form-item label="余额" prop="balance">
          <el-input-number v-model="editUserForm.balance" :min="0" :max="10000" :step="10" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible.edit = false">取消</el-button>
          <el-button type="primary" @click="editUser">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 充值对话框 -->
    <el-dialog
      v-model="dialogVisible.recharge"
      title="充值余额"
      width="500px"
    >
      <el-form :model="rechargeForm" :rules="rechargeRules" ref="rechargeFormRef" label-width="100px">
        <el-form-item label="用户名">
          <el-input v-model="rechargeForm.username" disabled />
        </el-form-item>
        <el-form-item label="当前余额">
          <el-input v-model="rechargeForm.currentBalance" disabled />
        </el-form-item>
        <el-form-item label="充值金额" prop="amount">
          <el-input-number v-model="rechargeForm.amount" :min="10" :max="1000" :step="10" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible.recharge = false">取消</el-button>
          <el-button type="primary" @click="rechargeUser">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useSystemStore } from '../../stores/system'
import { ElMessage, ElMessageBox } from 'element-plus'

const systemStore = useSystemStore()

const searchQuery = ref('')
const dialogVisible = ref({
  add: false,
  edit: false,
  recharge: false
})

const addUserFormRef = ref(null)
const editUserFormRef = ref(null)
const rechargeFormRef = ref(null)

const addUserForm = ref({
  username: '',
  password: '',
  balance: 0
})

const editUserForm = ref({
  id: '',
  username: '',
  password: '',
  balance: 0
})

const rechargeForm = ref({
  id: '',
  username: '',
  currentBalance: 0,
  amount: 100
})

const addUserRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ]
}

const editUserRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ]
}

const rechargeRules = {
  amount: [
    { required: true, message: '请输入充值金额', trigger: 'blur' }
  ]
}

const filteredUsers = computed(() => {
  if (!searchQuery.value) {
    return systemStore.users
  }
  return systemStore.users.filter(user => 
    user.username.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

const openAddUserDialog = () => {
  if (addUserFormRef.value) {
    addUserFormRef.value.resetFields()
  }
  addUserForm.value = {
    username: '',
    password: '',
    balance: 0
  }
  dialogVisible.value.add = true
}

const openEditUserDialog = (user) => {
  if (editUserFormRef.value) {
    editUserFormRef.value.resetFields()
  }
  editUserForm.value = {
    id: user.id,
    username: user.username,
    password: '',
    balance: user.balance
  }
  dialogVisible.value.edit = true
}

const openRechargeDialog = (user) => {
  if (rechargeFormRef.value) {
    rechargeFormRef.value.resetFields()
  }
  rechargeForm.value = {
    id: user.id,
    username: user.username,
    currentBalance: user.balance,
    amount: 100
  }
  dialogVisible.value.recharge = true
}

const addUser = async () => {
  try {
    if (!addUserFormRef.value) {
      ElMessage.error('表单未初始化，请重试')
      return
    }
    await addUserFormRef.value.validate()
    
    systemStore.addUser(addUserForm.value.username, addUserForm.value.password, addUserForm.value.balance)
    ElMessage.success('用户添加成功！')
    dialogVisible.value.add = false
  } catch (error) {
    console.error('添加用户验证失败:', error)
  }
}

const editUser = async () => {
  try {
    if (!editUserFormRef.value) {
      ElMessage.error('表单未初始化，请重试')
      return
    }
    await editUserFormRef.value.validate()
    
    const userIndex = systemStore.users.findIndex(u => u.id === editUserForm.value.id)
    if (userIndex > -1) {
      const updatedUser = {
        ...systemStore.users[userIndex],
        username: editUserForm.value.username,
        balance: editUserForm.value.balance
      }
      if (editUserForm.value.password) {
        updatedUser.password = editUserForm.value.password
      }
      systemStore.users.splice(userIndex, 1, updatedUser)
      systemStore.saveAllData()
      ElMessage.success('用户编辑成功！')
      dialogVisible.value.edit = false
    }
  } catch (error) {
    console.error('编辑用户验证失败:', error)
    ElMessage.error('编辑用户失败，请重试')
  }
}

const rechargeUser = async () => {
  try {
    if (!rechargeFormRef.value) {
      ElMessage.error('表单未初始化，请重试')
      return
    }
    await rechargeFormRef.value.validate()
    
    systemStore.updateUserBalance(rechargeForm.value.id, rechargeForm.value.amount)
    ElMessage.success(`充值成功！已为用户 ${rechargeForm.value.username} 充值 ${rechargeForm.value.amount} 元`)
    dialogVisible.value.recharge = false
  } catch (error) {
    console.error('充值验证失败:', error)
  }
}

const deleteUser = (userId) => {
  ElMessageBox.confirm('确定要删除这个用户吗？', '删除用户', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'danger'
  }).then(() => {
    const userIndex = systemStore.users.findIndex(u => u.id === userId)
    if (userIndex > -1) {
      systemStore.users.splice(userIndex, 1)
      systemStore.saveAllData()
      ElMessage.success('用户删除成功！')
    }
  }).catch(() => {
    // 取消操作
  })
}

onMounted(() => {
  // 确保加载最新的用户数据
  systemStore.loadAllData()
})
</script>

<style scoped>
.user-management {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.users-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-input {
  margin-bottom: 20px;
}

.action-btn {
  margin-right: 5px;
}

.empty-users {
  padding: 40px 0;
  text-align: center;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
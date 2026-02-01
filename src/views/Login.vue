<template>
  <div class="login-container">
    <div class="login-form-wrapper">
      <h1 class="login-title">网吧管理系统</h1>
      
      <el-tabs v-model="activeTab" class="login-tabs">
        <el-tab-pane label="顾客登录" name="customer">
          <el-form :model="loginForm" :rules="loginRules" ref="loginFormRef" class="login-form">
            <el-form-item label="用户名" prop="username">
              <el-input v-model="loginForm.username" placeholder="请输入用户名" />
            </el-form-item>
            <el-form-item label="密码" prop="password">
              <el-input v-model="loginForm.password" type="password" placeholder="请输入密码" show-password />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleLogin('customer')" class="login-btn">登录</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        
        <el-tab-pane label="管理员登录" name="admin">
          <el-form :model="adminForm" :rules="loginRules" ref="adminFormRef" class="login-form">
            <el-form-item label="用户名" prop="username">
              <el-input v-model="adminForm.username" placeholder="请输入管理员用户名" />
            </el-form-item>
            <el-form-item label="密码" prop="password">
              <el-input v-model="adminForm.password" type="password" placeholder="请输入管理员密码" show-password />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleLogin('admin')" class="login-btn">登录</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
      
      <div v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </div>
      
      <div class="login-info">
        <p>顾客测试账号：customer1 / 123456</p>
        <p>管理员测试账号：admin / admin123</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { useSystemStore } from '../stores/system'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()
const systemStore = useSystemStore()

const activeTab = ref('customer')
const loginForm = ref({
  username: '',
  password: ''
})
const adminForm = ref({
  username: '',
  password: ''
})
const loginFormRef = ref(null)
const adminFormRef = ref(null)
const errorMessage = ref('')

const loginRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ]
}

const handleLogin = async (role) => {
  errorMessage.value = ''
  
  let formRef, formData
  if (role === 'customer') {
    formRef = loginFormRef
    formData = loginForm.value
  } else {
    formRef = adminFormRef
    formData = adminForm.value
  }
  
  try {
    await formRef.value.validate()
    
    const result = userStore.login(formData.username, formData.password, role)
    
    if (result.success) {
      ElMessage.success('登录成功')
      if (role === 'customer') {
        router.push('/customer')
      } else {
        router.push('/admin')
      }
    } else {
      errorMessage.value = result.error
    }
  } catch (error) {
    console.error('登录验证失败:', error)
  }
}

onMounted(() => {
  // 初始化系统数据
  systemStore.initializeSystem()
})
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f5f7fa;
}

.login-form-wrapper {
  width: 400px;
  padding: 30px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.login-title {
  text-align: center;
  margin-bottom: 30px;
  color: #303133;
}

.login-tabs {
  margin-bottom: 20px;
}

.login-form {
  margin-top: 20px;
}

.login-btn {
  width: 100%;
  padding: 12px;
  font-size: 16px;
}

.error-message {
  margin-top: 15px;
  padding: 10px;
  background-color: #fef0f0;
  color: #f56c6c;
  border-radius: 4px;
  text-align: center;
}

.login-info {
  margin-top: 20px;
  padding: 15px;
  background-color: #ecf5ff;
  border-radius: 4px;
  font-size: 14px;
  line-height: 1.5;
}

.login-info p {
  margin: 5px 0;
  color: #409eff;
}
</style>
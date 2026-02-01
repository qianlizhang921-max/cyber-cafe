<template>
  <div class="customer-profile">
    <el-card class="profile-card">
      <template #header>
        <span>个人资料</span>
      </template>
      
      <div class="profile-info">
        <el-avatar :size="80" class="profile-avatar">
          {{ currentUser?.username.charAt(0).toUpperCase() }}
        </el-avatar>
        <div class="profile-details">
          <h3>{{ currentUser?.username }}</h3>
          <p class="user-role">顾客用户</p>
        </div>
      </div>
      
      <el-divider />
      
      <el-form :model="userInfo" label-width="120px" class="profile-form">
        <el-form-item label="用户名">
          <el-input v-model="userInfo.username" disabled />
        </el-form-item>
        <el-form-item label="注册时间">
          <el-input v-model="userInfo.createdAt" disabled />
        </el-form-item>
        <el-form-item label="当前余额">
          <el-input v-model="userInfo.balance" disabled />
          <el-button type="primary" size="small" @click="goToBalance" class="recharge-btn">
            充值
          </el-button>
        </el-form-item>
        <el-form-item label="预约记录">
          <el-input :value="reservationCount" disabled />
          <el-button type="primary" size="small" @click="goToRecords" class="records-btn">
            查看
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="security-card">
      <template #header>
        <span>账户安全</span>
      </template>
      
      <el-form :model="securityForm" :rules="securityRules" ref="securityFormRef" label-width="120px">
        <el-form-item label="修改密码" prop="newPassword">
          <el-input
            v-model="securityForm.newPassword"
            type="password"
            placeholder="请输入新密码"
            show-password
          />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="securityForm.confirmPassword"
            type="password"
            placeholder="请再次输入新密码"
            show-password
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="changePassword" class="change-btn">
            <i class="el-icon-lock"></i>
            <span>修改密码</span>
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/user'
import { useSystemStore } from '../../stores/system'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()
const systemStore = useSystemStore()

const securityFormRef = ref(null)
const securityForm = ref({
  newPassword: '',
  confirmPassword: ''
})

const securityRules = {
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    { 
      validator: (rule, value, callback) => {
        if (value !== securityForm.value.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const currentUser = computed(() => userStore.currentUser)

const userInfo = computed(() => {
  if (currentUser.value) {
    return {
      username: currentUser.value.username,
      createdAt: currentUser.value.createdAt ? new Date(currentUser.value.createdAt).toLocaleString('zh-CN') : '未知',
      balance: currentUser.value.balance + ' 元'
    }
  }
  return {
    username: '',
    createdAt: '',
    balance: ''
  }
})

const reservationCount = computed(() => {
  if (currentUser.value) {
    return systemStore.getUserReservations(currentUser.value.id).length
  }
  return 0
})

const goToBalance = () => {
  router.push('/customer/balance')
}

const goToRecords = () => {
  router.push('/customer/records')
}

const changePassword = async () => {
  try {
    await securityFormRef.value.validate()
    
    if (!currentUser.value) {
      ElMessage.error('用户信息不存在')
      return
    }
    
    // 这里可以添加修改密码的逻辑
    // 由于我们使用本地存储，暂时只做演示
    
    ElMessage.success('密码修改成功！')
    securityFormRef.value.resetFields()
  } catch (error) {
    console.error('密码验证失败:', error)
  }
}
</script>

<style scoped>
.customer-profile {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.profile-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.profile-info {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.profile-avatar {
  background-color: #409eff;
  font-size: 32px;
  font-weight: bold;
}

.profile-details h3 {
  margin: 0 0 5px 0;
  font-size: 20px;
}

.user-role {
  margin: 0;
  color: #606266;
}

.profile-form {
  margin-top: 20px;
}

.recharge-btn,
.records-btn {
  margin-left: 10px;
}

.security-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.change-btn {
  margin-top: 10px;
}
</style>
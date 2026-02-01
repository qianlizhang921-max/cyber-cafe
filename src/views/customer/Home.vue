<template>
  <div class="customer-home">
    <el-card class="welcome-card">
      <div class="welcome-info">
        <h2>欢迎回来，{{ currentUser?.username }}！</h2>
        <p>您的当前余额：<el-tag type="success" size="large">{{ currentUser?.balance }} 元</el-tag></p>
        <p>今天是 {{ todayDate }}</p>
      </div>
      <div class="quick-actions">
        <el-button type="primary" @click="goToReserve" class="action-btn">
          <i class="el-icon-ticket"></i>
          <span>立即预约</span>
        </el-button>
        <el-button type="success" @click="goToBalance" class="action-btn">
          <i class="el-icon-wallet"></i>
          <span>充值余额</span>
        </el-button>
        <el-button type="info" @click="goToRecords" class="action-btn">
          <i class="el-icon-document"></i>
          <span>我的预约</span>
        </el-button>
      </div>
    </el-card>

    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-info">
            <i class="el-icon-monitor"></i>
            <div>
              <p class="stat-label">可用机器</p>
              <p class="stat-value">{{ availableMachines.length }}</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-info">
            <i class="el-icon-user-filled"></i>
            <div>
              <p class="stat-label">占用机器</p>
              <p class="stat-value">{{ occupiedMachines.length }}</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-info">
            <i class="el-icon-ticket"></i>
            <div>
              <p class="stat-label">已预约</p>
              <p class="stat-value">{{ reservedMachines.length }}</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-info">
            <i class="el-icon-money"></i>
            <div>
              <p class="stat-label">我的预约</p>
              <p class="stat-value">{{ myReservations.length }}</p>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="machine-layout-card">
      <template #header>
        <div class="card-header">
          <span>网吧机器布局</span>
          <el-button type="primary" @click="refreshLayout" size="small">
            <i class="el-icon-refresh"></i>
            <span>刷新</span>
          </el-button>
        </div>
      </template>
      <CafeLayout />
    </el-card>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/user'
import { useSystemStore } from '../../stores/system'
import CafeLayout from '../../components/CafeLayout.vue'

const router = useRouter()
const userStore = useUserStore()
const systemStore = useSystemStore()

const currentUser = computed(() => userStore.currentUser)
const availableMachines = computed(() => systemStore.availableMachines)
const occupiedMachines = computed(() => systemStore.occupiedMachines)
const reservedMachines = computed(() => systemStore.reservedMachines)
const myReservations = computed(() => {
  if (currentUser.value) {
    return systemStore.getUserReservations(currentUser.value.id).filter(r => r.status === 'reserved')
  }
  return []
})

const todayDate = computed(() => {
  return new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  })
})

const goToReserve = () => {
  router.push('/customer/reserve')
}

const goToBalance = () => {
  router.push('/customer/balance')
}

const goToRecords = () => {
  router.push('/customer/records')
}

const refreshLayout = () => {
  // 刷新布局，重新加载机器状态
  systemStore.loadAllData()
}
</script>

<style scoped>
.customer-home {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.welcome-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 12px;
  overflow: hidden;
}

.welcome-info {
  padding: 20px;
}

.welcome-info h2 {
  margin: 0 0 10px 0;
  font-size: 24px;
}

.welcome-info p {
  margin: 5px 0;
  font-size: 16px;
}

.quick-actions {
  display: flex;
  gap: 10px;
  padding: 20px;
  background-color: rgba(255, 255, 255, 0.1);
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.action-btn {
  flex: 1;
}

.stats-row {
  margin: 20px 0;
}

.stat-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.stat-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.stat-icon {
  font-size: 32px;
  color: #409eff;
}

.stat-label {
  margin: 0;
  font-size: 14px;
  color: #606266;
}

.stat-value {
  margin: 5px 0 0 0;
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.machine-layout-card {
  margin-top: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
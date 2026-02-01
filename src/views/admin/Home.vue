<template>
  <div class="admin-home">
    <h1>系统概览</h1>
    
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-info">
            <i class="el-icon-user stat-icon"></i>
            <div>
              <p class="stat-label">总用户数</p>
              <p class="stat-value">{{ totalUsers }}</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-info">
            <i class="el-icon-monitor stat-icon"></i>
            <div>
              <p class="stat-label">总机器数</p>
              <p class="stat-value">{{ totalMachines }}</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-info">
            <i class="el-icon-ticket stat-icon"></i>
            <div>
              <p class="stat-label">当前预约</p>
              <p class="stat-value">{{ currentReservations }}</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-info">
            <i class="el-icon-money stat-icon"></i>
            <div>
              <p class="stat-label">总收入</p>
              <p class="stat-value">{{ totalRevenue }}元</p>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="status-row">
      <el-col :span="8">
        <el-card class="status-card">
          <template #header>
            <span>机器状态</span>
          </template>
          <el-progress :percentage="availableMachinesPercentage" :status="'success'" />
          <p class="status-text">可用：{{ availableMachines }} / {{ totalMachines }}</p>
          <el-progress :percentage="occupiedMachinesPercentage" :status="'warning'" />
          <p class="status-text">占用：{{ occupiedMachines }} / {{ totalMachines }}</p>
          <el-progress :percentage="reservedMachinesPercentage" :status="'warning'" />
          <p class="status-text">已预约：{{ reservedMachines }} / {{ totalMachines }}</p>
        </el-card>
      </el-col>
      <el-col :span="16">
        <el-card class="recent-reservations-card">
          <template #header>
            <span>最近预约</span>
          </template>
          <el-table :data="recentReservations" style="width: 100%">
            <el-table-column prop="id" label="预约编号" width="180" />
            <el-table-column label="用户" width="120">
              <template #default="scope">
                {{ getUserName(scope.row.userId) }}
              </template>
            </el-table-column>
            <el-table-column label="机器" width="150">
              <template #default="scope">
                {{ getMachineName(scope.row.machineId) }}
              </template>
            </el-table-column>
            <el-table-column prop="reservationTime" label="预约时间" width="200" />
            <el-table-column label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getStatusType(scope.row.status)">
                  {{ getStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="system-info-card">
      <template #header>
        <span>系统信息</span>
      </template>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="系统名称">网吧管理系统</el-descriptions-item>
        <el-descriptions-item label="版本">1.0.0</el-descriptions-item>
        <el-descriptions-item label="当前日期">{{ currentDate }}</el-descriptions-item>
        <el-descriptions-item label="机器配置">
          <span>12台大厅 + 3个五人间 + 6个双人间 + 4个三人间 + 4个四人间</span>
        </el-descriptions-item>
        <el-descriptions-item label="总机器数">{{ totalMachines }}台</el-descriptions-item>
        <el-descriptions-item label="预约限制">每个用户最多1台</el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useSystemStore } from '../../stores/system'

const systemStore = useSystemStore()

const totalUsers = computed(() => systemStore.users.length)
const totalMachines = computed(() => systemStore.machines.length)
const availableMachines = computed(() => systemStore.availableMachines.length)
const occupiedMachines = computed(() => systemStore.occupiedMachines.length)
const reservedMachines = computed(() => systemStore.reservedMachines.length)
const currentReservations = computed(() => systemStore.getActiveReservations.length)

const availableMachinesPercentage = computed(() => {
  return totalMachines.value > 0 ? Math.round((availableMachines.value / totalMachines.value) * 100) : 0
})

const occupiedMachinesPercentage = computed(() => {
  return totalMachines.value > 0 ? Math.round((occupiedMachines.value / totalMachines.value) * 100) : 0
})

const reservedMachinesPercentage = computed(() => {
  return totalMachines.value > 0 ? Math.round((reservedMachines.value / totalMachines.value) * 100) : 0
})

const totalRevenue = computed(() => {
  // 模拟总收入计算
  return 15800
})

const recentReservations = computed(() => {
  return systemStore.reservations
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)
})

const getUserName = (userId) => {
  const user = systemStore.users.find(u => u.id === userId)
  return user ? user.username : '未知用户'
}

const getMachineName = (machineId) => {
  const machine = systemStore.getMachineById(machineId)
  return machine ? machine.name : '未知机器'
}

const getStatusText = (status) => {
  const statusMap = {
    reserved: '已预约',
    cancelled: '已取消',
    completed: '已完成'
  }
  return statusMap[status] || status
}

const getStatusType = (status) => {
  const typeMap = {
    reserved: 'success',
    cancelled: 'danger',
    completed: 'info'
  }
  return typeMap[status] || 'warning'
}

const currentDate = computed(() => {
  return new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  })
})

onMounted(() => {
  // 确保加载最新的系统数据
  systemStore.loadAllData()
})
</script>

<style scoped>
.admin-home {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.admin-home h1 {
  margin: 0 0 20px 0;
  font-size: 24px;
  color: #303133;
}

.stats-row {
  margin-bottom: 20px;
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

.status-row {
  margin-bottom: 20px;
}

.status-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.status-text {
  margin: 5px 0 15px 0;
  font-size: 14px;
  color: #606266;
}

.recent-reservations-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.system-info-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  margin-top: 20px;
}
</style>
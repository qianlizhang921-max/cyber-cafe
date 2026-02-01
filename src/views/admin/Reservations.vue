<template>
  <div class="reservation-management">
    <el-card class="reservations-card">
      <template #header>
        <div class="card-header">
          <span>预约管理</span>
          <el-button type="primary" @click="refreshReservations" class="refresh-btn">
            <i class="el-icon-refresh"></i>
            <span>刷新数据</span>
          </el-button>
        </div>
      </template>
      
      <el-row :gutter="20" class="filter-row">
        <el-col :span="12">
          <el-input
            v-model="searchQuery"
            placeholder="搜索用户或机器"
            prefix-icon="Search"
            class="w-full"
          />
        </el-col>
        <el-col :span="12">
          <el-select v-model="reservationStatusFilter" placeholder="按状态筛选" class="w-full">
            <el-option label="全部状态" value="" />
            <el-option label="已预约" value="reserved" />
            <el-option label="已取消" value="cancelled" />
            <el-option label="已完成" value="completed" />
          </el-select>
        </el-col>
      </el-row>
      
      <el-table :data="filteredReservations" style="width: 100%">
        <el-table-column prop="id" label="预约编号" width="180" />
        <el-table-column label="用户" width="150">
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
        <el-table-column prop="duration" label="时长" width="80">
          <template #default="scope">
            {{ scope.row.duration }}小时
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="200" />
        <el-table-column label="操作" width="120">
          <template #default="scope">
            <el-button
              v-if="scope.row.status === 'reserved'"
              type="danger"
              size="small"
              @click="cancelReservation(scope.row.id)"
            >
              取消
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div v-if="filteredReservations.length === 0" class="empty-reservations">
        <el-empty description="暂无预约数据" />
      </div>
    </el-card>

    <el-card class="reservation-stats-card">
      <template #header>
        <span>预约统计</span>
      </template>
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stat-item">
            <p class="stat-value">{{ totalReservations }}</p>
            <p class="stat-label">总预约数</p>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <p class="stat-value">{{ activeReservations }}</p>
            <p class="stat-label">当前预约</p>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <p class="stat-value">{{ cancelledReservations }}</p>
            <p class="stat-label">已取消预约</p>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <p class="stat-value">{{ completedReservations }}</p>
            <p class="stat-label">已完成预约</p>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useSystemStore } from '../../stores/system'
import { ElMessage, ElMessageBox } from 'element-plus'

const systemStore = useSystemStore()

const searchQuery = ref('')
const reservationStatusFilter = ref('')

const filteredReservations = computed(() => {
  return systemStore.reservations.filter(reservation => {
    const matchesSearch = !searchQuery.value || 
      getUserName(reservation.userId).toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      getMachineName(reservation.machineId).toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchesStatus = !reservationStatusFilter.value || reservation.status === reservationStatusFilter.value
    return matchesSearch && matchesStatus
  }).sort((a, b) => 
    new Date(b.createdAt) - new Date(a.createdAt)
  )
})

const totalReservations = computed(() => systemStore.reservations.length)
const activeReservations = computed(() => systemStore.getActiveReservations.length)
const cancelledReservations = computed(() => 
  systemStore.reservations.filter(r => r.status === 'cancelled').length
)
const completedReservations = computed(() => 
  systemStore.reservations.filter(r => r.status === 'completed').length
)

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

const cancelReservation = (reservationId) => {
  ElMessageBox.confirm('确定要取消这个预约吗？', '取消预约', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'danger'
  }).then(() => {
    const result = systemStore.cancelReservation(reservationId)
    if (result.success) {
      ElMessage.success('预约已取消！')
    } else {
      ElMessage.error(result.error)
    }
  }).catch(() => {
    // 取消操作
  })
}

const refreshReservations = () => {
  systemStore.loadAllData()
  ElMessage.success('预约数据已刷新！')
}

onMounted(() => {
  // 确保加载最新的预约数据
  systemStore.loadAllData()
})
</script>

<style scoped>
.reservation-management {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.reservations-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.filter-row {
  margin-bottom: 20px;
}

.empty-reservations {
  padding: 40px 0;
  text-align: center;
}

.reservation-stats-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.stat-item {
  text-align: center;
  padding: 20px 0;
  background-color: #f5f7fa;
  border-radius: 8px;
}

.stat-value {
  margin: 0 0 5px 0;
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
}

.stat-label {
  margin: 0;
  font-size: 14px;
  color: #606266;
}
</style>
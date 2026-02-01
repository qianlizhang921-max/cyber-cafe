<template>
  <div class="reservation-records">
    <el-card class="records-card">
      <template #header>
        <div class="card-header">
          <span>我的预约</span>
          <el-button type="primary" @click="goToReserve" class="reserve-btn">
            <i class="el-icon-ticket"></i>
            <span>新预约</span>
          </el-button>
        </div>
      </template>
      
      <el-tabs v-model="activeTab" class="records-tabs">
        <el-tab-pane label="全部预约" name="all">
          <el-table :data="allReservations" style="width: 100%">
            <el-table-column prop="id" label="预约编号" width="180" />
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
          <div v-if="allReservations.length === 0" class="empty-records">
            <el-empty description="暂无预约记录" />
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="已预约" name="reserved">
          <el-table :data="reservedReservations" style="width: 100%">
            <el-table-column prop="id" label="预约编号" width="180" />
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
            <el-table-column label="操作" width="120">
              <template #default="scope">
                <el-button type="danger" size="small" @click="cancelReservation(scope.row.id)">
                  取消
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          <div v-if="reservedReservations.length === 0" class="empty-records">
            <el-empty description="暂无已预约记录" />
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="已取消" name="cancelled">
          <el-table :data="cancelledReservations" style="width: 100%">
            <el-table-column prop="id" label="预约编号" width="180" />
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
            <el-table-column prop="cancelledAt" label="取消时间" width="200" />
          </el-table>
          <div v-if="cancelledReservations.length === 0" class="empty-records">
            <el-empty description="暂无已取消记录" />
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/user'
import { useSystemStore } from '../../stores/system'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()
const systemStore = useSystemStore()

const activeTab = ref('all')

const currentUser = computed(() => userStore.currentUser)

const allReservations = computed(() => {
  try {
    if (currentUser.value) {
      return systemStore.reservations.filter(reservation => reservation.userId === currentUser.value.id).sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt) : new Date(0)
        const dateB = b.createdAt ? new Date(b.createdAt) : new Date(0)
        return dateB - dateA
      })
    }
    return []
  } catch (error) {
    console.error('Error getting reservations:', error)
    return []
  }
})

const reservedReservations = computed(() => {
  return allReservations.value.filter(r => r.status === 'reserved')
})

const cancelledReservations = computed(() => {
  return allReservations.value.filter(r => r.status === 'cancelled')
})

const getMachineName = (machineId) => {
  try {
    const machine = systemStore.machines.find(m => m.id === machineId)
    return machine ? machine.name : '未知机器'
  } catch (error) {
    console.error('Error getting machine name:', error)
    return '未知机器'
  }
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

const goToReserve = () => {
  router.push('/customer/reserve')
}

const cancelReservation = (reservationId) => {
  ElMessageBox.confirm('确定要取消这个预约吗？', '取消预约', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const result = systemStore.cancelReservation(reservationId)
    if (result.success) {
      ElMessage.success('预约已取消，余额已退还')
    } else {
      ElMessage.error(result.error)
    }
  }).catch(() => {
    // 取消操作
  })
}

onMounted(() => {
  // 确保加载最新的预约状态
  systemStore.loadAllData()
})
</script>

<style scoped>
.reservation-records {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.records-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.reserve-btn {
  display: flex;
  align-items: center;
  gap: 5px;
}

.records-tabs {
  margin-top: 20px;
}

.empty-records {
  padding: 40px 0;
  text-align: center;
}
</style>
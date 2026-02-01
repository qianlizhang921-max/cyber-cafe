<template>
  <div class="machine-management">
    <el-card class="machines-card">
      <template #header>
        <div class="card-header">
          <span>机器管理</span>
          <el-button type="primary" @click="refreshMachines" class="refresh-btn">
            <i class="el-icon-refresh"></i>
            <span>刷新状态</span>
          </el-button>
        </div>
      </template>
      
      <el-row :gutter="20" class="filter-row">
        <el-col :span="8">
          <el-select v-model="machineTypeFilter" placeholder="按类型筛选" class="w-full">
            <el-option label="全部类型" value="" />
            <el-option label="大厅" value="hall" />
            <el-option label="双人间" value="private2" />
            <el-option label="三人间" value="private3" />
            <el-option label="四人间" value="private4" />
            <el-option label="五人间" value="private5" />
          </el-select>
        </el-col>
        <el-col :span="8">
          <el-select v-model="machineStatusFilter" placeholder="按状态筛选" class="w-full">
            <el-option label="全部状态" value="" />
            <el-option label="可用" value="available" />
            <el-option label="占用" value="occupied" />
            <el-option label="已预约" value="reserved" />
          </el-select>
        </el-col>
        <el-col :span="8">
          <el-input
            v-model="searchQuery"
            placeholder="搜索机器名称"
            prefix-icon="Search"
            class="w-full"
          />
        </el-col>
      </el-row>
      
      <el-table :data="filteredMachines" style="width: 100%" class="machines-table">
        <el-table-column prop="id" label="机器ID" width="100" />
        <el-table-column prop="name" label="机器名称" width="150" />
        <el-table-column label="类型" width="100">
          <template #default="scope">
            <el-tag :type="getMachineTypeTag(scope.row.type)">
              {{ getMachineTypeText(scope.row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getMachineStatusTag(scope.row.status)">
              {{ getMachineStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="价格" width="140">
          <template #default="scope">
            <el-input-number
              v-model="scope.row.price"
              :min="1"
              :max="50"
              :step="1"
              size="small"
              @change="updateMachinePrice(scope.row.id, scope.row.price)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-select
              v-model="scope.row.status"
              size="small"
              @change="updateMachineStatus(scope.row.id, scope.row.status)"
              class="status-select"
            >
              <el-option label="可用" value="available" />
              <el-option label="占用" value="occupied" />
              <el-option label="已预约" value="reserved" />
            </el-select>
          </template>
        </el-table-column>
      </el-table>
      
      <div v-if="filteredMachines.length === 0" class="empty-machines">
        <el-empty description="暂无机器数据" />
      </div>
    </el-card>

    <el-card class="machine-stats-card">
      <template #header>
        <span>机器统计</span>
      </template>
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stat-item">
            <p class="stat-value">{{ totalMachines }}</p>
            <p class="stat-label">总机器数</p>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <p class="stat-value">{{ availableMachines }}</p>
            <p class="stat-label">可用机器</p>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <p class="stat-value">{{ occupiedMachines }}</p>
            <p class="stat-label">占用机器</p>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <p class="stat-value">{{ reservedMachines }}</p>
            <p class="stat-label">已预约机器</p>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useSystemStore } from '../../stores/system'
import { ElMessage } from 'element-plus'

const systemStore = useSystemStore()

const searchQuery = ref('')
const machineTypeFilter = ref('')
const machineStatusFilter = ref('')

const filteredMachines = computed(() => {
  return systemStore.machines.filter(machine => {
    const matchesSearch = !searchQuery.value || 
      machine.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchesType = !machineTypeFilter.value || machine.type === machineTypeFilter.value
    const matchesStatus = !machineStatusFilter.value || machine.status === machineStatusFilter.value
    return matchesSearch && matchesType && matchesStatus
  })
})

const totalMachines = computed(() => systemStore.machines.length)
const availableMachines = computed(() => systemStore.availableMachines.length)
const occupiedMachines = computed(() => systemStore.occupiedMachines.length)
const reservedMachines = computed(() => systemStore.reservedMachines.length)

const getMachineTypeText = (type) => {
  const typeMap = {
    hall: '大厅',
    private2: '双人间',
    private3: '三人间',
    private4: '四人间',
    private5: '五人间'
  }
  return typeMap[type] || type
}

const getMachineTypeTag = (type) => {
  const tagMap = {
    hall: 'primary',
    private2: 'success',
    private3: 'warning',
    private4: 'info',
    private5: 'danger'
  }
  return tagMap[type] || 'default'
}

const getMachineStatusText = (status) => {
  const statusMap = {
    available: '可用',
    occupied: '占用',
    reserved: '已预约'
  }
  return statusMap[status] || status
}

const getMachineStatusTag = (status) => {
  const tagMap = {
    available: 'success',
    occupied: 'warning',
    reserved: 'info'
  }
  return tagMap[status] || 'default'
}

const updateMachineStatus = (machineId, status) => {
  const result = systemStore.updateMachineStatus(machineId, status)
  if (result.success) {
    ElMessage.success('机器状态更新成功！')
  } else {
    ElMessage.error(result.error)
  }
}

const updateMachinePrice = (machineId, price) => {
  const result = systemStore.updateMachinePrice(machineId, price)
  if (result.success) {
    ElMessage.success('机器价格更新成功！')
  } else {
    ElMessage.error(result.error)
  }
}

const refreshMachines = () => {
  systemStore.loadAllData()
  ElMessage.success('机器状态已刷新！')
}

onMounted(() => {
  // 确保加载最新的机器数据
  systemStore.loadAllData()
})
</script>

<style scoped>
.machine-management {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.machines-card {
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

.machines-table {
  margin-top: 20px;
}

.status-select {
  width: 120px;
}

.empty-machines {
  padding: 40px 0;
  text-align: center;
}

.machine-stats-card {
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
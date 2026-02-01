<template>
  <div class="reserve-seat">
    <el-card class="reserve-card">
      <template #header>
        <div class="card-header">
          <span>预约选座</span>
          <el-tag type="warning">每个用户最多只能预约1台机器</el-tag>
        </div>
      </template>
      
      <div class="reserve-form">
        <el-form :model="reserveForm" :rules="reserveRules" ref="reserveFormRef" label-width="120px">
          <el-form-item label="选择机器" prop="machineId">
            <el-select v-model="reserveForm.machineId" placeholder="请选择机器" class="w-full">
              <el-option
                v-for="machine in availableMachines"
                :key="machine.id"
                :label="machine.name"
                :value="machine.id"
              >
                <div class="machine-option">
                  <span>{{ machine.name }}</span>
                  <el-tag type="success" size="small">{{ machine.price }}元/小时</el-tag>
                </div>
              </el-option>
            </el-select>
          </el-form-item>
          
          <el-form-item label="预约时间" prop="reservationTime">
            <el-date-picker
              v-model="reserveForm.reservationTime"
              type="datetime"
              placeholder="请选择预约时间"
              format="YYYY-MM-DD HH:mm"
              value-format="YYYY-MM-DD HH:mm"
              class="w-full"
              :min-date="minDate"
            />
          </el-form-item>
          
          <el-form-item label="预约时长" prop="duration">
            <el-slider
              v-model="reserveForm.duration"
              :min="1"
              :max="8"
              :step="1"
              show-input
              input-size="small"
              class="w-full"
            />
            <div class="duration-info">
              <span>预计费用：{{ calculateCost() }} 元</span>
              <el-tag :type="canAfford ? 'success' : 'danger'">
                {{ canAfford ? '余额充足' : '余额不足' }}
              </el-tag>
            </div>
          </el-form-item>
          
          <el-form-item>
            <el-button type="primary" @click="handleReserve" :disabled="!canAfford" class="reserve-btn">
              <i class="el-icon-ticket"></i>
              <span>确认预约</span>
            </el-button>
            <el-button @click="resetForm" class="reset-btn">
              <i class="el-icon-refresh"></i>
              <span>重置</span>
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>

    <el-card class="machine-status-card">
      <template #header>
        <span>机器状态</span>
      </template>
      <CafeLayout />
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '../../stores/user'
import { useSystemStore } from '../../stores/system'
import { ElMessage } from 'element-plus'
import CafeLayout from '../../components/CafeLayout.vue'

const userStore = useUserStore()
const systemStore = useSystemStore()

const reserveFormRef = ref(null)
const reserveForm = ref({
  machineId: '',
  reservationTime: '',
  duration: 2
})

const reserveRules = {
  machineId: [
    { required: true, message: '请选择机器', trigger: 'change' }
  ],
  reservationTime: [
    { required: true, message: '请选择预约时间', trigger: 'change' }
  ],
  duration: [
    { required: true, message: '请选择预约时长', trigger: 'change' }
  ]
}

const currentUser = computed(() => userStore.currentUser)
const availableMachines = computed(() => systemStore.availableMachines)

const minDate = computed(() => {
  const now = new Date()
  return new Date(now.getTime() - 30 * 60 * 1000) // 允许预约当前时间及以后
})

const calculateCost = () => {
  if (!reserveForm.value.machineId || !reserveForm.value.duration) {
    return 0
  }
  const machine = systemStore.getMachineById(reserveForm.value.machineId)
  if (!machine) {
    return 0
  }
  const basePrice = systemStore.settings.basePrice
  const reservationFee = systemStore.settings.reservationFee
  return basePrice * reserveForm.value.duration + reservationFee
}

const canAfford = computed(() => {
  const cost = calculateCost()
  return currentUser.value && currentUser.value.balance >= cost
})

const handleReserve = async () => {
  try {
    await reserveFormRef.value.validate()
    
    if (!currentUser.value) {
      ElMessage.error('用户信息不存在')
      return
    }
    
    const result = systemStore.reserveSeat(
      currentUser.value.id,
      reserveForm.value.machineId,
      reserveForm.value.reservationTime,
      reserveForm.value.duration
    )
    
    if (result.success) {
      ElMessage.success('预约成功！')
      resetForm()
    } else {
      ElMessage.error(result.error)
    }
  } catch (error) {
    console.error('预约验证失败:', error)
  }
}

const resetForm = () => {
  reserveFormRef.value.resetFields()
  reserveForm.value.duration = 2
}

onMounted(() => {
  // 确保加载最新的机器状态
  systemStore.loadAllData()
})
</script>

<style scoped>
.reserve-seat {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.reserve-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.reserve-form {
  padding: 20px 0;
}

.machine-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.duration-info {
  margin-top: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.reserve-btn,
.reset-btn {
  width: 120px;
}

.machine-status-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  margin-top: 20px;
}

.w-full {
  width: 100%;
}
</style>
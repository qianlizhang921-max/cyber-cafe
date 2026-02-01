<template>
  <div class="system-settings">
    <el-card class="settings-card">
      <template #header>
        <span>系统设置</span>
      </template>
      
      <el-form :model="settingsForm" :rules="settingsRules" ref="settingsFormRef" label-width="150px" class="settings-form">
        <el-form-item label="基础价格（元/小时）" prop="basePrice">
          <el-input-number
            v-model="settingsForm.basePrice"
            :min="1"
            :max="50"
            :step="1"
            class="w-full"
          />
          <p class="form-hint">所有机器的基础收费价格</p>
        </el-form-item>
        
        <el-form-item label="预约费用（元）" prop="reservationFee">
          <el-input-number
            v-model="settingsForm.reservationFee"
            :min="0"
            :max="20"
            :step="1"
            class="w-full"
          />
          <p class="form-hint">每次预约收取的额外费用</p>
        </el-form-item>
        
        <el-form-item label="预约限制" prop="reservationLimit">
          <el-input-number
            v-model="settingsForm.reservationLimit"
            :min="1"
            :max="10"
            :step="1"
            class="w-full"
            disabled
          />
          <p class="form-hint">每个用户最多可预约的机器数（当前固定为1）</p>
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="saveSettings" class="save-btn">
            <i class="el-icon-check"></i>
            <span>保存设置</span>
          </el-button>
          <el-button @click="resetSettings" class="reset-btn">
            <i class="el-icon-refresh"></i>
            <span>重置</span>
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="system-info-card">
      <template #header>
        <span>系统信息</span>
      </template>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="系统名称">网吧管理系统</el-descriptions-item>
        <el-descriptions-item label="版本">1.0.0</el-descriptions-item>
        <el-descriptions-item label="技术栈">Vue 3 + Element Plus + Pinia</el-descriptions-item>
        <el-descriptions-item label="数据存储">本地存储</el-descriptions-item>
        <el-descriptions-item label="机器配置">
          <span>12台大厅 + 3个五人间 + 6个双人间 + 4个三人间 + 4个四人间</span>
        </el-descriptions-item>
        <el-descriptions-item label="总机器数">{{ totalMachines }}台</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card class="danger-zone-card">
      <template #header>
        <span class="danger-zone-title">危险操作</span>
      </template>
      <el-alert
        title="警告：以下操作会清除所有系统数据，请谨慎操作！"
        type="error"
        show-icon
        class="danger-alert"
      />
      <el-button type="danger" @click="clearAllData" class="clear-btn">
        <i class="el-icon-delete"></i>
        <span>清除所有数据</span>
      </el-button>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useSystemStore } from '../../stores/system'
import { ElMessage, ElMessageBox } from 'element-plus'

const systemStore = useSystemStore()

const settingsFormRef = ref(null)
const settingsForm = ref({
  basePrice: 5,
  reservationFee: 2,
  reservationLimit: 1
})

const settingsRules = {
  basePrice: [
    { required: true, message: '请输入基础价格', trigger: 'blur' }
  ],
  reservationFee: [
    { required: true, message: '请输入预约费用', trigger: 'blur' }
  ]
}

const totalMachines = computed(() => systemStore.machines.length)

const saveSettings = async () => {
  try {
    await settingsFormRef.value.validate()
    
    systemStore.updateSettings({
      basePrice: settingsForm.value.basePrice,
      reservationFee: settingsForm.value.reservationFee
    })
    
    ElMessage.success('设置保存成功！')
  } catch (error) {
    console.error('设置验证失败:', error)
  }
}

const resetSettings = () => {
  settingsFormRef.value.resetFields()
  loadCurrentSettings()
}

const loadCurrentSettings = () => {
  settingsForm.value.basePrice = systemStore.settings.basePrice
  settingsForm.value.reservationFee = systemStore.settings.reservationFee
  settingsForm.value.reservationLimit = 1 // 固定为1
}

const clearAllData = () => {
  ElMessageBox.confirm(
    '确定要清除所有系统数据吗？此操作不可恢复！',
    '清除所有数据',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'danger'
    }
  ).then(() => {
    // 清除所有数据并重新初始化
    systemStore.machines = []
    systemStore.users = []
    systemStore.reservations = []
    systemStore.settings = {
      basePrice: 5,
      reservationFee: 2
    }
    systemStore.saveAllData()
    
    // 重新初始化系统
    systemStore.initializeSystem()
    
    // 重新加载设置
    loadCurrentSettings()
    
    ElMessage.success('所有数据已清除并重新初始化！')
  }).catch(() => {
    // 取消操作
  })
}

onMounted(() => {
  loadCurrentSettings()
})
</script>

<style scoped>
.system-settings {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.settings-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.settings-form {
  padding: 20px 0;
}

.form-hint {
  margin: 5px 0 0 0;
  font-size: 12px;
  color: #909399;
}

.save-btn,
.reset-btn {
  width: 120px;
}

.system-info-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.danger-zone-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border-left: 4px solid #f56c6c;
}

.danger-zone-title {
  color: #f56c6c;
  font-weight: bold;
}

.danger-alert {
  margin-bottom: 20px;
}

.clear-btn {
  width: 200px;
}

.w-full {
  width: 100%;
}
</style>
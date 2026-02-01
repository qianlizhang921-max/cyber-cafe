<template>
  <div class="balance-management">
    <el-card class="balance-card">
      <template #header>
        <div class="card-header">
          <span>余额管理</span>
          <el-tag type="success" size="large">{{ currentUser?.balance }} 元</el-tag>
        </div>
      </template>
      
      <div class="balance-form">
        <el-form :model="rechargeForm" :rules="rechargeRules" ref="rechargeFormRef" label-width="100px">
          <el-form-item label="充值金额" prop="amount">
            <el-input-number
              v-model="rechargeForm.amount"
              :min="10"
              :max="1000"
              :step="10"
              class="w-full"
              placeholder="请输入充值金额"
            />
          </el-form-item>
          
          <el-form-item label="充值方式" prop="paymentMethod">
            <el-radio-group v-model="rechargeForm.paymentMethod" class="w-full">
              <el-radio-button label="alipay">支付宝</el-radio-button>
              <el-radio-button label="wechat">微信支付</el-radio-button>
              <el-radio-button label="cash">现金</el-radio-button>
            </el-radio-group>
          </el-form-item>
          
          <el-form-item>
            <el-button type="primary" @click="handleRecharge" class="recharge-btn">
              <i class="el-icon-money"></i>
              <span>确认充值</span>
            </el-button>
            <el-button @click="resetForm" class="reset-btn">
              <i class="el-icon-refresh"></i>
              <span>重置</span>
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>

    <el-card class="recharge-history-card">
      <template #header>
        <span>充值记录</span>
      </template>
      <el-table :data="rechargeHistory" style="width: 100%">
        <el-table-column prop="amount" label="充值金额" width="120" />
        <el-table-column prop="paymentMethod" label="充值方式" width="120">
          <template #default="scope">
            <el-tag :type="getPaymentMethodType(scope.row.paymentMethod)">
              {{ getPaymentMethodText(scope.row.paymentMethod) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="充值时间" width="200" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'success' ? 'success' : 'danger'">
              {{ scope.row.status === 'success' ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="rechargeHistory.length === 0" class="empty-history">
        <el-empty description="暂无充值记录" />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useUserStore } from '../../stores/user'
import { useSystemStore } from '../../stores/system'
import { ElMessage } from 'element-plus'

const userStore = useUserStore()
const systemStore = useSystemStore()

const rechargeFormRef = ref(null)
const rechargeForm = ref({
  amount: 100,
  paymentMethod: 'alipay'
})

const rechargeRules = {
  amount: [
    { required: true, message: '请输入充值金额', trigger: 'blur' },
    { type: 'number', min: 10, message: '充值金额不能少于10元', trigger: 'blur' }
  ],
  paymentMethod: [
    { required: true, message: '请选择充值方式', trigger: 'change' }
  ]
}

const currentUser = computed(() => userStore.currentUser)

// 模拟充值历史记录
const rechargeHistory = ref([
  {
    id: '1',
    amount: 100,
    paymentMethod: 'alipay',
    createdAt: '2024-01-01 10:00:00',
    status: 'success'
  },
  {
    id: '2',
    amount: 50,
    paymentMethod: 'wechat',
    createdAt: '2024-01-02 14:30:00',
    status: 'success'
  }
])

const handleRecharge = async () => {
  try {
    await rechargeFormRef.value.validate()
    
    if (!currentUser.value) {
      ElMessage.error('用户信息不存在')
      return
    }
    
    // 执行充值操作
    userStore.updateUserBalance(currentUser.value.id, rechargeForm.value.amount)
    
    // 添加到充值历史
    const newRecharge = {
      id: Date.now().toString(),
      amount: rechargeForm.value.amount,
      paymentMethod: rechargeForm.value.paymentMethod,
      createdAt: new Date().toLocaleString('zh-CN'),
      status: 'success'
    }
    rechargeHistory.value.unshift(newRecharge)
    
    ElMessage.success(`充值成功！已为您的账户充值 ${rechargeForm.value.amount} 元`)
    resetForm()
  } catch (error) {
    console.error('充值验证失败:', error)
  }
}

const resetForm = () => {
  rechargeFormRef.value.resetFields()
  rechargeForm.value.amount = 100
  rechargeForm.value.paymentMethod = 'alipay'
}

const getPaymentMethodText = (method) => {
  const methods = {
    alipay: '支付宝',
    wechat: '微信支付',
    cash: '现金'
  }
  return methods[method] || method
}

const getPaymentMethodType = (method) => {
  const types = {
    alipay: 'primary',
    wechat: 'success',
    cash: 'warning'
  }
  return types[method] || 'info'
}
</script>

<style scoped>
.balance-management {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.balance-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.balance-form {
  padding: 20px 0;
}

.recharge-btn,
.reset-btn {
  width: 120px;
}

.recharge-history-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  margin-top: 20px;
}

.empty-history {
  padding: 40px 0;
  text-align: center;
}

.w-full {
  width: 100%;
}
</style>
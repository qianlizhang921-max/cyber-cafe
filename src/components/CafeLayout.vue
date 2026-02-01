<template>
  <div class="cafe-layout">
    <h3>网吧机器布局</h3>
    
    <!-- 大厅机器 -->
    <div class="machine-section">
      <h4>大厅</h4>
      <div class="machine-grid hall-grid">
        <div
          v-for="machine in hallMachines"
          :key="machine.id"
          :class="['machine-card', `status-${machine.status}`]"
          @click="selectMachine(machine)"
        >
          <div class="machine-name">{{ machine.name }}</div>
          <div class="machine-status">{{ getStatusText(machine.status) }}</div>
          <div class="machine-price">{{ machine.price }}元/小时</div>
        </div>
      </div>
    </div>

    <!-- 双人间 -->
    <div class="machine-section">
      <h4>双人间</h4>
      <div class="room-grid">
        <div
          v-for="(room, index) in doubleRooms"
          :key="index"
          class="room-card"
        >
          <div class="room-name">双人间{{ String.fromCharCode(65 + index) }}</div>
          <div class="room-machines">
            <div
              v-for="machine in room"
              :key="machine.id"
              :class="['machine-card', `status-${machine.status}`]"
              @click="selectMachine(machine)"
            >
              <div class="machine-name">{{ machine.name }}</div>
              <div class="machine-status">{{ getStatusText(machine.status) }}</div>
              <div class="machine-price">{{ machine.price }}元/小时</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 三人间 -->
    <div class="machine-section">
      <h4>三人间</h4>
      <div class="room-grid">
        <div
          v-for="(room, index) in tripleRooms"
          :key="index"
          class="room-card"
        >
          <div class="room-name">三人间{{ String.fromCharCode(65 + index) }}</div>
          <div class="room-machines">
            <div
              v-for="machine in room"
              :key="machine.id"
              :class="['machine-card', `status-${machine.status}`]"
              @click="selectMachine(machine)"
            >
              <div class="machine-name">{{ machine.name }}</div>
              <div class="machine-status">{{ getStatusText(machine.status) }}</div>
              <div class="machine-price">{{ machine.price }}元/小时</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 四人间 -->
    <div class="machine-section">
      <h4>四人间</h4>
      <div class="room-grid">
        <div
          v-for="(room, index) in quadrupleRooms"
          :key="index"
          class="room-card"
        >
          <div class="room-name">四人间{{ String.fromCharCode(65 + index) }}</div>
          <div class="room-machines">
            <div
              v-for="machine in room"
              :key="machine.id"
              :class="['machine-card', `status-${machine.status}`]"
              @click="selectMachine(machine)"
            >
              <div class="machine-name">{{ machine.name }}</div>
              <div class="machine-status">{{ getStatusText(machine.status) }}</div>
              <div class="machine-price">{{ machine.price }}元/小时</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 五人间 -->
    <div class="machine-section">
      <h4>五人间</h4>
      <div class="room-grid">
        <div
          v-for="(room, index) in quintupleRooms"
          :key="index"
          class="room-card"
        >
          <div class="room-name">五人间{{ String.fromCharCode(65 + index) }}</div>
          <div class="room-machines">
            <div
              v-for="machine in room"
              :key="machine.id"
              :class="['machine-card', `status-${machine.status}`]"
              @click="selectMachine(machine)"
            >
              <div class="machine-name">{{ machine.name }}</div>
              <div class="machine-status">{{ getStatusText(machine.status) }}</div>
              <div class="machine-price">{{ machine.price }}元/小时</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 机器状态图例 -->
    <div class="status-legend">
      <h4>状态说明</h4>
      <div class="legend-items">
        <div class="legend-item">
          <div class="legend-color available"></div>
          <span>可用</span>
        </div>
        <div class="legend-item">
          <div class="legend-color occupied"></div>
          <span>占用</span>
        </div>
        <div class="legend-item">
          <div class="legend-color reserved"></div>
          <span>已预约</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useSystemStore } from '../stores/system'
import { ElMessage } from 'element-plus'

const systemStore = useSystemStore()

const hallMachines = computed(() => {
  return systemStore.machines.filter(machine => machine.type === 'hall')
})

const doubleRooms = computed(() => {
  const machines = systemStore.machines.filter(machine => machine.type === 'private2')
  const rooms = []
  for (let i = 0; i < machines.length; i += 2) {
    rooms.push(machines.slice(i, i + 2))
  }
  return rooms
})

const tripleRooms = computed(() => {
  const machines = systemStore.machines.filter(machine => machine.type === 'private3')
  const rooms = []
  for (let i = 0; i < machines.length; i += 3) {
    rooms.push(machines.slice(i, i + 3))
  }
  return rooms
})

const quadrupleRooms = computed(() => {
  const machines = systemStore.machines.filter(machine => machine.type === 'private4')
  const rooms = []
  for (let i = 0; i < machines.length; i += 4) {
    rooms.push(machines.slice(i, i + 4))
  }
  return rooms
})

const quintupleRooms = computed(() => {
  const machines = systemStore.machines.filter(machine => machine.type === 'private5')
  const rooms = []
  for (let i = 0; i < machines.length; i += 5) {
    rooms.push(machines.slice(i, i + 5))
  }
  return rooms
})

const getStatusText = (status) => {
  const statusMap = {
    available: '可用',
    occupied: '占用',
    reserved: '已预约'
  }
  return statusMap[status] || status
}

const selectMachine = (machine) => {
  ElMessage.info(`${machine.name} - ${getStatusText(machine.status)} - ${machine.price}元/小时`)
}

onMounted(() => {
  // 确保加载最新的机器状态
  systemStore.loadAllData()
})
</script>

<style scoped>
.cafe-layout {
  padding: 20px 0;
}

.cafe-layout h3 {
  margin: 0 0 20px 0;
  font-size: 18px;
  color: #303133;
}

.machine-section {
  margin-bottom: 30px;
}

.machine-section h4 {
  margin: 0 0 15px 0;
  font-size: 16px;
  color: #409eff;
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 5px;
}

.machine-grid {
  display: grid;
  gap: 10px;
}

.hall-grid {
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
}

.room-grid {
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
}

.room-card {
  border: 1px solid #ebeef5;
  border-radius: 8px;
  padding: 15px;
  background-color: #f9fafc;
}

.room-name {
  font-weight: bold;
  margin-bottom: 10px;
  color: #303133;
}

.room-machines {
  display: grid;
  gap: 10px;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
}

.machine-card {
  border: 1px solid #ebeef5;
  border-radius: 6px;
  padding: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.machine-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.machine-card.status-available {
  background-color: #f0f9eb;
  border-color: #c2e7b0;
}

.machine-card.status-occupied {
  background-color: #fef0f0;
  border-color: #fbc4c4;
}

.machine-card.status-reserved {
  background-color: #ecf5ff;
  border-color: #adc6ff;
}

.machine-name {
  font-weight: bold;
  margin-bottom: 5px;
  font-size: 14px;
}

.machine-status {
  font-size: 12px;
  margin-bottom: 5px;
  color: #606266;
}

.machine-price {
  font-size: 12px;
  color: #909399;
}

.status-legend {
  margin-top: 30px;
  padding: 20px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background-color: #f5f7fa;
}

.status-legend h4 {
  margin: 0 0 15px 0;
  font-size: 14px;
  color: #303133;
}

.legend-items {
  display: flex;
  gap: 20px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.legend-color {
  width: 20px;
  height: 20px;
  border-radius: 4px;
}

.legend-color.available {
  background-color: #f0f9eb;
  border: 1px solid #c2e7b0;
}

.legend-color.occupied {
  background-color: #fef0f0;
  border: 1px solid #fbc4c4;
}

.legend-color.reserved {
  background-color: #ecf5ff;
  border: 1px solid #adc6ff;
}

@media (max-width: 768px) {
  .hall-grid {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  }
  
  .room-grid {
    grid-template-columns: 1fr;
  }
  
  .room-machines {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  }
  
  .legend-items {
    flex-wrap: wrap;
  }
}
</style>
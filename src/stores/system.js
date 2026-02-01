import { defineStore } from 'pinia'
import { StorageService } from '../services/StorageService'

export const useSystemStore = defineStore('system', {
  state: () => ({
    machines: [],
    users: [],
    reservations: [],
    settings: {
      basePrice: 5,
      reservationFee: 2
    }
  }),
  getters: {
    availableMachines: (state) => {
      return state.machines.filter(machine => machine.status === 'available')
    },
    occupiedMachines: (state) => {
      return state.machines.filter(machine => machine.status === 'occupied')
    },
    reservedMachines: (state) => {
      return state.machines.filter(machine => machine.status === 'reserved')
    },
    getMachineById: (state) => (id) => {
      return state.machines.find(machine => machine.id === id)
    },
    getUserReservations: (state) => (userId) => {
      return state.reservations.filter(reservation => reservation.userId === userId)
    },
    getActiveReservations: (state) => {
      return state.reservations.filter(reservation => reservation.status === 'reserved')
    }
  },
  actions: {
    initializeSystem() {
      this.loadAllData()
      
      // 如果没有机器数据，初始化机器
      if (this.machines.length === 0) {
        this.initializeMachines()
      }
      
      // 如果没有用户数据，初始化默认用户
      if (this.users.length === 0) {
        this.initializeUsers()
      }
    },
    initializeMachines() {
      const machines = []
      let idCounter = 1
      
      // 12台大厅电脑
      for (let i = 0; i < 12; i++) {
        machines.push({
          id: idCounter++,
          name: `大厅${i + 1}`,
          type: 'hall',
          status: 'available',
          currentUserId: null,
          startTime: null,
          price: 5
        })
      }
      
      // 3个五人间（每个5台设备）
      for (let roomIndex = 0; roomIndex < 3; roomIndex++) {
        const roomName = `五人包${String.fromCharCode(65 + roomIndex)}`
        for (let machineIndex = 0; machineIndex < 5; machineIndex++) {
          machines.push({
            id: idCounter++,
            name: `${roomName}${machineIndex + 1}`,
            type: 'private5',
            status: 'available',
            currentUserId: null,
            startTime: null,
            price: 8
          })
        }
      }
      
      // 6个双人间（每个2台设备）
      for (let roomIndex = 0; roomIndex < 6; roomIndex++) {
        const roomName = `双人包${String.fromCharCode(65 + roomIndex)}`
        for (let machineIndex = 0; machineIndex < 2; machineIndex++) {
          machines.push({
            id: idCounter++,
            name: `${roomName}${machineIndex + 1}`,
            type: 'private2',
            status: 'available',
            currentUserId: null,
            startTime: null,
            price: 6
          })
        }
      }
      
      // 4个三人间（每个3台设备）
      for (let roomIndex = 0; roomIndex < 4; roomIndex++) {
        const roomName = `三人包${String.fromCharCode(65 + roomIndex)}`
        for (let machineIndex = 0; machineIndex < 3; machineIndex++) {
          machines.push({
            id: idCounter++,
            name: `${roomName}${machineIndex + 1}`,
            type: 'private3',
            status: 'available',
            currentUserId: null,
            startTime: null,
            price: 7
          })
        }
      }
      
      // 4个四人间（每个4台设备）
      for (let roomIndex = 0; roomIndex < 4; roomIndex++) {
        const roomName = `四人包${String.fromCharCode(65 + roomIndex)}`
        for (let machineIndex = 0; machineIndex < 4; machineIndex++) {
          machines.push({
            id: idCounter++,
            name: `${roomName}${machineIndex + 1}`,
            type: 'private4',
            status: 'available',
            currentUserId: null,
            startTime: null,
            price: 7
          })
        }
      }
      
      this.machines = machines
      this.saveAllData()
    },
    initializeUsers() {
      // 添加默认管理员账号
      // 添加默认顾客账号
      this.users = [
        {
          id: '1',
          username: 'customer1',
          password: '123456',
          role: 'customer',
          balance: 100,
          createdAt: new Date().toISOString()
        }
      ]
      this.saveAllData()
    },
    addUser(username, password, balance = 0) {
      const newUser = {
        id: Date.now().toString(),
        username,
        password,
        role: 'customer',
        balance,
        createdAt: new Date().toISOString()
      }
      this.users.push(newUser)
      this.saveAllData()
      return newUser
    },
    updateUserBalance(userId, amount) {
      const user = this.users.find(u => u.id === userId)
      if (user) {
        user.balance += amount
        this.saveAllData()
      }
    },
    reserveSeat(userId, machineId, reservationTime, duration) {
      // 检查机器是否可用
      const machine = this.getMachineById(machineId)
      if (!machine || machine.status !== 'available') {
        return { success: false, error: '机器不可用' }
      }
      
      // 检查用户是否存在
      const user = this.users.find(u => u.id === userId)
      if (!user) {
        return { success: false, error: '用户不存在' }
      }
      
      // 检查用户当前的预约数量，最多允许1个
      const userReservations = this.reservations.filter(r =>
        r.userId === userId && r.status === 'reserved'
      )
      if (userReservations.length >= 1) {
        return { success: false, error: '每个用户最多只能预约1台机器' }
      }
      
      // 检查用户余额是否足够
      const totalCost = this.settings.basePrice * duration + this.settings.reservationFee
      if (user.balance < totalCost) {
        return { success: false, error: '余额不足' }
      }
      
      // 创建预约
      const newReservation = {
        id: Date.now().toString(),
        userId,
        machineId,
        reservationTime,
        duration,
        status: 'reserved',
        createdAt: new Date().toISOString()
      }
      
      // 更新机器状态
      machine.status = 'reserved'
      
      // 扣减用户余额
      user.balance -= totalCost
      
      // 添加预约记录
      this.reservations.push(newReservation)
      
      // 保存数据
      this.saveAllData()
      
      return { success: true, reservation: newReservation }
    },
    cancelReservation(reservationId) {
      const reservation = this.reservations.find(r => r.id === reservationId)
      if (reservation && reservation.status === 'reserved') {
        // 更新机器状态
        const machine = this.getMachineById(reservation.machineId)
        if (machine) {
          machine.status = 'available'
        }
        
        // 退还用户余额
        const user = this.users.find(u => u.id === reservation.userId)
        if (user) {
          const totalCost = this.settings.basePrice * reservation.duration + this.settings.reservationFee
          user.balance += totalCost
        }
        
        // 更新预约状态
        reservation.status = 'cancelled'
        reservation.cancelledAt = new Date().toISOString()
        
        // 保存数据
        this.saveAllData()
        
        return { success: true }
      }
      return { success: false, error: '预约不存在或已取消' }
    },
    updateMachineStatus(machineId, status) {
      const machine = this.getMachineById(machineId)
      if (machine) {
        machine.status = status
        if (status === 'occupied') {
          machine.startTime = new Date().toISOString()
        } else if (status === 'available') {
          machine.currentUserId = null
          machine.startTime = null
        }
        this.saveAllData()
        return { success: true }
      }
      return { success: false, error: '机器不存在' }
    },
    updateMachinePrice(machineId, price) {
      const machine = this.getMachineById(machineId)
      if (machine) {
        machine.price = price
        this.saveAllData()
        return { success: true }
      }
      return { success: false, error: '机器不存在' }
    },
    updateSettings(newSettings) {
      this.settings = { ...this.settings, ...newSettings }
      this.saveAllData()
    },
    saveAllData() {
      StorageService.save('cyber-cafe:machines', this.machines)
      StorageService.save('cyber-cafe:users', this.users)
      StorageService.save('cyber-cafe:reservations', this.reservations)
      StorageService.save('cyber-cafe:settings', this.settings)
    },
    loadAllData() {
      this.machines = StorageService.load('cyber-cafe:machines') || []
      this.users = StorageService.load('cyber-cafe:users') || []
      this.reservations = StorageService.load('cyber-cafe:reservations') || []
      this.settings = StorageService.load('cyber-cafe:settings') || this.settings
    }
  }
})
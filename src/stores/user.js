import { defineStore } from 'pinia'
import { useSystemStore } from './system'

export const useUserStore = defineStore('user', {
  state: () => ({
    currentUser: null,
    isLoggedIn: false
  }),
  getters: {
    getUserById: (state) => (id) => {
      const systemStore = useSystemStore()
      return systemStore.users.find(user => user.id === id)
    }
  },
  actions: {
    login(username, password, role) {
      const systemStore = useSystemStore()
      let user

      if (role === 'admin') {
        // 管理员登录
        if (username === 'admin' && password === 'admin123') {
          user = {
            id: 'admin',
            username: 'admin',
            role: 'admin',
            balance: 0
          }
        }
      } else {
        // 顾客登录
        user = systemStore.users.find(u => 
          u.username === username && 
          u.password === password && 
          u.role === 'customer'
        )
      }

      if (user) {
        this.currentUser = user
        this.isLoggedIn = true
        return { success: true }
      } else {
        return { success: false, error: '用户名或密码错误' }
      }
    },
    logout() {
      this.currentUser = null
      this.isLoggedIn = false
    },
    updateUserBalance(userId, amount) {
      const systemStore = useSystemStore()
      const user = systemStore.users.find(u => u.id === userId)
      if (user) {
        user.balance += amount
        systemStore.saveAllData()
        // 如果是当前用户，更新当前用户信息
        if (this.currentUser && this.currentUser.id === userId) {
          this.currentUser.balance = user.balance
        }
      }
    }
  }
})
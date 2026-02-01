<template>
  <div class="admin-dashboard">
    <aside class="sidebar">
      <div class="sidebar-header">
        <h2>管理员中心</h2>
      </div>
      <nav class="sidebar-nav">
        <ul>
          <li>
            <router-link to="/admin" class="nav-item">
              <i class="el-icon-s-home"></i>
              <span>首页</span>
            </router-link>
          </li>
          <li>
            <router-link to="/admin/users" class="nav-item">
              <i class="el-icon-user"></i>
              <span>用户管理</span>
            </router-link>
          </li>
          <li>
            <router-link to="/admin/machines" class="nav-item">
              <i class="el-icon-monitor"></i>
              <span>机器管理</span>
            </router-link>
          </li>
          <li>
            <router-link to="/admin/reservations" class="nav-item">
              <i class="el-icon-ticket"></i>
              <span>预约管理</span>
            </router-link>
          </li>
          <li>
            <router-link to="/admin/settings" class="nav-item">
              <i class="el-icon-setting"></i>
              <span>系统设置</span>
            </router-link>
          </li>
        </ul>
      </nav>
      <div class="sidebar-footer">
        <el-button type="danger" @click="handleLogout" class="logout-btn">
          <i class="el-icon-switch-button"></i>
          <span>退出登录</span>
        </el-button>
      </div>
    </aside>
    <main class="main-content">
      <header class="main-header">
        <div class="admin-info">
          <span>管理员：{{ currentUser?.username }}</span>
        </div>
      </header>
      <div class="content-wrapper">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/user'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

const currentUser = computed(() => userStore.currentUser)

const handleLogout = () => {
  userStore.logout()
  ElMessage.success('退出登录成功')
  router.push('/login')
}
</script>

<style scoped>
.admin-dashboard {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  width: 200px;
  background-color: #303133;
  color: white;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid #404040;
}

.sidebar-header h2 {
  margin: 0;
  font-size: 18px;
  text-align: center;
}

.sidebar-nav {
  flex: 1;
  padding: 20px 0;
}

.sidebar-nav ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  color: #c0c4cc;
  text-decoration: none;
  transition: all 0.3s;
}

.nav-item:hover,
.nav-item.router-link-active {
  background-color: #404040;
  color: #409eff;
}

.nav-item el-icon {
  margin-right: 10px;
}

.sidebar-footer {
  padding: 20px;
  border-top: 1px solid #404040;
}

.logout-btn {
  width: 100%;
  justify-content: center;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #f5f7fa;
  overflow: hidden;
}

.main-header {
  padding: 0 20px;
  height: 60px;
  background-color: white;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.admin-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.content-wrapper {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}
</style>
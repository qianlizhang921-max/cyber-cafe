import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/user'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/customer',
    component: () => import('../views/customer/Dashboard.vue'),
    meta: { requiresAuth: true, roles: ['customer'] },
    children: [
      {
        path: '',
        name: 'CustomerHome',
        component: () => import('../views/customer/Home.vue')
      },
      {
        path: 'reserve',
        name: 'ReserveSeat',
        component: () => import('../views/customer/ReserveSeat.vue')
      },
      {
        path: 'balance',
        name: 'CustomerBalance',
        component: () => import('../views/customer/Balance.vue')
      },
      {
        path: 'records',
        name: 'CustomerRecords',
        component: () => import('../views/customer/Records.vue')
      },
      {
        path: 'profile',
        name: 'CustomerProfile',
        component: () => import('../views/customer/Profile.vue')
      }
    ]
  },
  {
    path: '/admin',
    component: () => import('../views/admin/Dashboard.vue'),
    meta: { requiresAuth: true, roles: ['admin'] },
    children: [
      {
        path: '',
        name: 'AdminHome',
        component: () => import('../views/admin/Home.vue')
      },
      {
        path: 'users',
        name: 'UserManagement',
        component: () => import('../views/admin/UserManagement.vue')
      },
      {
        path: 'machines',
        name: 'MachineManagement',
        component: () => import('../views/admin/MachineManagement.vue')
      },
      {
        path: 'reservations',
        name: 'ReservationManagement',
        component: () => import('../views/admin/Reservations.vue')
      },
      {
        path: 'settings',
        name: 'SystemSettings',
        component: () => import('../views/admin/Settings.vue')
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/login'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
  const requiredRoles = to.matched.flatMap(record => record.meta.roles || [])

  if (requiresAuth) {
    if (!userStore.isLoggedIn) {
      next('/login')
    } else {
      if (requiredRoles.length > 0) {
        if (requiredRoles.includes(userStore.currentUser?.role)) {
          next()
        } else {
          next('/login')
        }
      } else {
        next()
      }
    }
  } else {
    next()
  }
})

export default router
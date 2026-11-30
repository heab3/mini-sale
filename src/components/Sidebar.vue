
<script setup>
import { useRouter, useRoute } from 'vue-router'

import {
  Odometer,
  User,
  UserFilled,
  Grid,
  ScaleToOriginal,
  ShoppingCart,
  Tickets,
  Document,
  Shop,
  Goods,
  Money,
  Setting
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()

const menus = [
  { name: 'Dashboard', path: '/', icon: Odometer },
  { name: 'Employees', path: '/employees', icon: User },
  { name: 'Customers', path: '/customers', icon: UserFilled },
  { name: 'Categories', path: '/categories', icon: Grid },
  { name: 'Units', path: '/units', icon: ScaleToOriginal },
  { name: 'Items', path: '/items', icon: Goods },
  { name: 'Sales', path: '/sales', icon: ShoppingCart },
  { name: 'Sale Details', path: '/sale-details', icon: Tickets },
  { name: 'Receipts', path: '/receipts', icon: Document },
  { name: 'Vendors', path: '/vendors', icon: Shop },
  { name: 'Purchases', path: '/purchases', icon: Goods },
  { name: 'Payments', path: '/payments', icon: Money },
  { name: 'Settings', path: '/settings', icon: Setting }
]

function navigate(path) {
  router.push(path)
}
</script>

<template>
  <aside class="sidebar">

    <!-- Brand -->
    <div class="brand">
      <div class="brand-icon">
        <el-icon><ShoppingCart /></el-icon>
      </div>

      <div>
        <h2>Sale Mini</h2>
        <span>Management System</span>
      </div>
    </div>

    <!-- Menu Title -->
    <p class="menu-title">MAIN MENU</p>

    <!-- Navigation -->
    <nav class="menu-list">
      <div
        v-for="menu in menus"
        :key="menu.path"
        class="menu-item"
        :class="{ active: route.path === menu.path }"
        @click="navigate(menu.path)"
      >
        <el-icon>
          <component :is="menu.icon" />
        </el-icon>

        <span>{{ menu.name }}</span>
      </div>
    </nav>

    <!-- User Profile -->
    <div class="sidebar-bottom">
      <div class="user-profile">
        <el-avatar :size="40">AD</el-avatar>

        <div class="user-info">
          <strong>Admin User</strong>
          <span>Administrator</span>
        </div>
      </div>
    </div>

  </aside>
</template>

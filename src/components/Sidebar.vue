
<script setup>
import {
  ref,
  computed,
  watch,
  onMounted,
  onBeforeUnmount
} from 'vue'

import { useRouter, useRoute } from 'vue-router'

import {
  Odometer,
  User,
  UserFilled,
  Grid,
  ScaleToOriginal,
  ShoppingCart,
  Document,
  Shop,
  Goods,
  Money,
  Setting,
  ArrowUp
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()

const settingsOpen = ref(false)
const hiddenMenus = ref([])

// =====================================
// MAIN MENU
// =====================================

const mainMenus = [
  { name: 'Dashboard', path: '/', icon: Odometer },
  { name: 'Employees', path: '/employees', icon: User },
  { name: 'Customers', path: '/customers', icon: UserFilled },
  { name: 'Sales', path: '/sales', icon: ShoppingCart },
  { name: 'Vendors', path: '/vendors', icon: Shop },
  { name: 'Purchases', path: '/purchases', icon: Goods }
]

// =====================================
// SETTINGS SUBMENU
// =====================================

const extraMenus = [
  { name: 'Categories', path: '/categories', icon: Grid },
  { name: 'Units', path: '/units', icon: ScaleToOriginal },
  { name: 'Items', path: '/items', icon: Goods },
  { name: 'Receipts', path: '/receipts', icon: Document },
  { name: 'Payments', path: '/payments', icon: Money }
]

// =====================================
// LOAD HIDDEN PAGES
// =====================================

function syncHiddenMenus() {
  try {
    const saved = localStorage.getItem('shopSettings')
    const parsed = saved ? JSON.parse(saved) : {}

    const savedHiddenMenus = Array.isArray(parsed.hiddenMenus)
      ? parsed.hiddenMenus
      : []

    // Units, Dashboard and Employees always visible
    hiddenMenus.value = savedHiddenMenus.filter(
      path =>
        path !== '/' &&
        path !== '/employees' &&
        path !== '/units'
    )

    // Update localStorage if Units was hidden
    if (
      JSON.stringify(hiddenMenus.value) !==
      JSON.stringify(savedHiddenMenus)
    ) {
      localStorage.setItem(
        'shopSettings',
        JSON.stringify({
          ...parsed,
          hiddenMenus: hiddenMenus.value
        })
      )
    }
  } catch (error) {
    console.error('Cannot load hidden pages:', error)
    hiddenMenus.value = []
  }
}

// =====================================
// LISTEN FOR SETTINGS CHANGES
// =====================================

function handleStorage(event) {
  if (!event.key || event.key === 'shopSettings') {
    syncHiddenMenus()
  }
}

onMounted(() => {
  syncHiddenMenus()

  window.addEventListener(
    'shop-settings-updated',
    syncHiddenMenus
  )

  window.addEventListener('storage', handleStorage)
})

onBeforeUnmount(() => {
  window.removeEventListener(
    'shop-settings-updated',
    syncHiddenMenus
  )

  window.removeEventListener('storage', handleStorage)
})

// =====================================
// VISIBLE MAIN MENUS
// =====================================

const visibleMainMenus = computed(() => {
  return mainMenus.filter(menu => {
    if (
      menu.path === '/' ||
      menu.path === '/employees'
    ) {
      return true
    }

    return !hiddenMenus.value.includes(menu.path)
  })
})

// =====================================
// VISIBLE SETTINGS SUBMENUS
// =====================================

const visibleExtraMenus = computed(() => {
  return extraMenus.filter(menu => {
    // Always show Units
    if (menu.path === '/units') {
      return true
    }

    return !hiddenMenus.value.includes(menu.path)
  })
})

// =====================================
// SETTINGS ACTIVE STATE
// =====================================

const isSettingsGroupActive = computed(() => {
  return (
    route.path === '/settings' ||
    extraMenus.some(item => item.path === route.path)
  )
})

// =====================================
// AUTO OPEN SETTINGS GROUP
// =====================================

watch(
  () => route.path,
  path => {
    if (
      path === '/settings' ||
      extraMenus.some(item => item.path === path)
    ) {
      settingsOpen.value = true
    }
  },
  { immediate: true }
)

// =====================================
// TOGGLE SETTINGS DROPDOWN
// =====================================

function toggleSettingsGroup() {
  settingsOpen.value = !settingsOpen.value
}

// =====================================
// OPEN SETTINGS PAGE
// =====================================

function openSettingsPage() {
  router.push('/settings')
}

// =====================================
// NAVIGATION
// =====================================

function navigate(path) {
  router.push(path)
}
</script>

<template>
  <aside class="sidebar">

    <!-- BRAND -->
    <div class="brand">
      <div class="brand-icon">
        <el-icon>
          <ShoppingCart />
        </el-icon>
      </div>

      <div>
        <h2>Sale Mini</h2>
        <span>Management System</span>
      </div>
    </div>

    <p class="menu-title">MAIN MENU</p>

    <nav class="menu-list">

      <!-- MAIN MENUS -->
      <div
        v-for="menu in visibleMainMenus"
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

      <!-- SETTINGS GROUP -->
      <div class="menu-group">

        <div class="settings-header">

          <button
            type="button"
            class="menu-item group-header"
            :class="{ active: route.path === '/settings' }"
            @click="openSettingsPage"
          >
            <el-icon>
              <Setting />
            </el-icon>

            <span>Settings</span>
          </button>

          <button
            type="button"
            class="chevron-button"
            aria-label="Toggle settings submenu"
            @click="toggleSettingsGroup"
          >
            <el-icon
              class="chevron-icon"
              :class="{ collapsed: !settingsOpen }"
            >
              <ArrowUp />
            </el-icon>
          </button>

        </div>

        <!-- SETTINGS SUBMENU -->
        <div
          v-show="settingsOpen"
          class="submenu-list"
        >
          <div
            v-for="child in visibleExtraMenus"
            :key="child.path"
            class="menu-item submenu-item"
            :class="{ active: route.path === child.path }"
            @click="navigate(child.path)"
          >
            <el-icon>
              <component :is="child.icon" />
            </el-icon>

            <span>{{ child.name }}</span>
          </div>
        </div>

      </div>
    </nav>

    <!-- USER PROFILE -->
    <div class="sidebar-bottom">
      <div class="user-profile">

        <el-avatar :size="40">
          AD
        </el-avatar>

        <div class="user-info">
          <strong>Admin User</strong>
          <span>Administrator</span>
        </div>

      </div>
    </div>

  </aside>
</template>

<style scoped>
.settings-header {
  display: flex;
  align-items: center;
  width: 100%;
  position: relative;
}

.settings-header .group-header {
  flex: 1;
  width: 100%;
  border: none;
  background: transparent;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.settings-header .group-header.active {
  background: #0d6efd;
  color: #ffffff;
}

.chevron-button {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 2;
}

.chevron-button:hover {
  background: rgba(255, 255, 255, 0.12);
}

.chevron-icon {
  transition: transform 0.2s ease;
}

.chevron-icon.collapsed {
  transform: rotate(180deg);
}

.submenu-list {
  margin-top: 8px;
  margin-left: 24px;
  padding-left: 14px;
  border-left: 1.5px solid rgba(148, 163, 184, 0.35);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.submenu-item.active {
  background: rgba(13, 110, 253, 0.18);
  color: #ffffff;
}
</style>

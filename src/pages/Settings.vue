
<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Moon, Sunny } from '@element-plus/icons-vue'

// =====================================
// RESTORABLE PAGES
// =====================================

const configurableMenus = [
  { name: 'Customers', path: '/customers' },
  { name: 'Sales', path: '/sales' },
  { name: 'Vendors', path: '/vendors' },
  { name: 'Purchases', path: '/purchases' },
  { name: 'Categories', path: '/categories' },
  { name: 'Units', path: '/units' },
  { name: 'Items', path: '/items' },
  { name: 'Receipts', path: '/receipts' },
  { name: 'Payments', path: '/payments' }
]

// =====================================
// DEFAULT SETTINGS
// =====================================

const defaultSettings = {
  shopName: 'My Mini Shop',
  phone: '012345678',
  address: 'Phnom Penh, Cambodia',
  currency: 'USD',
  tax: 10,
  lowStock: 5,
  darkMode: false,
  hiddenMenus: []
}

const settings = ref({
  ...defaultSettings,
  hiddenMenus: []
})

const selectedHiddenPage = ref('')

// =====================================
// HIDDEN PAGE OPTIONS
// =====================================

const hiddenPageOptions = computed(() => {
  return configurableMenus.filter(menu =>
    settings.value.hiddenMenus.includes(menu.path)
  )
})

// =====================================
// APPLY THEME
// =====================================

const applyTheme = (dark) => {
  document.documentElement.classList.toggle('dark', dark)
  document.body.classList.toggle('dark-mode', dark)
}

// =====================================
// SAVE SETTINGS TO LOCAL STORAGE
// =====================================

const persistSettings = () => {
  localStorage.setItem(
    'shopSettings',
    JSON.stringify(settings.value)
  )

  window.dispatchEvent(
    new Event('shop-settings-updated')
  )
}

// =====================================
// LOAD SETTINGS
// =====================================

onMounted(() => {
  try {
    const savedSettings = localStorage.getItem('shopSettings')

    if (savedSettings) {
      const parsed = JSON.parse(savedSettings)

      const hiddenMenus = Array.isArray(parsed.hiddenMenus)
        ? parsed.hiddenMenus.filter(
            path => path !== '/' && path !== '/employees'
          )
        : []

      settings.value = {
        ...defaultSettings,
        ...parsed,
        hiddenMenus
      }

      if (
        hiddenMenus.length !==
        (Array.isArray(parsed.hiddenMenus)
          ? parsed.hiddenMenus.length
          : 0)
      ) {
        persistSettings()
      }
    }
  } catch (error) {
    console.error('Cannot load settings:', error)

    settings.value = {
      ...defaultSettings,
      hiddenMenus: []
    }
  }

  applyTheme(settings.value.darkMode)
})

// =====================================
// WATCH DARK MODE
// =====================================

watch(
  () => settings.value.darkMode,
  (newValue) => {
    applyTheme(newValue)
  }
)

// =====================================
// RESTORE HIDDEN PAGE
// =====================================

const restorePage = (path) => {
  if (!path) return

  const page = configurableMenus.find(
    menu => menu.path === path
  )

  settings.value.hiddenMenus =
    settings.value.hiddenMenus.filter(
      item => item !== path
    )

  persistSettings()

  selectedHiddenPage.value = ''

  ElMessage.success(
    `${page?.name || 'Page'} restored successfully!`
  )
}

// =====================================
// SAVE SETTINGS
// =====================================

const saveSettings = () => {
  persistSettings()
  applyTheme(settings.value.darkMode)

  ElMessage.success('Settings saved successfully!')
}

// =====================================
// RESET SETTINGS
// =====================================

const resetSettings = async () => {
  try {
    await ElMessageBox.confirm(
      'Are you sure you want to reset settings?',
      'Warning',
      {
        confirmButtonText: 'Yes',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }
    )

    settings.value = {
      ...defaultSettings,
      hiddenMenus: []
    }

    selectedHiddenPage.value = ''

    persistSettings()
    applyTheme(false)

    ElMessage.success('Settings reset successfully!')
  } catch {
    // User cancelled
  }
}
</script>

<template>
  <div class="settings-page">

    <el-card class="settings-card" shadow="never">

      <!-- HIDDEN PAGES -->
      <div class="settings-section">
        <h3>Hidden Pages</h3>
        <p>
          Select a hidden page to restore it to the sidebar.
        </p>
      </div>

      <el-form label-position="top">

        <el-form-item label="Restore Hidden Page">
          <el-select
            v-model="selectedHiddenPage"
            placeholder="Select a hidden page"
            style="width: 100%"
            clearable
            :disabled="hiddenPageOptions.length === 0"
            @change="restorePage"
          >
            <el-option
              v-for="menu in hiddenPageOptions"
              :key="menu.path"
              :label="menu.name"
              :value="menu.path"
            />
          </el-select>

          <p
            v-if="hiddenPageOptions.length === 0"
            class="empty-message"
          >
            All pages are currently visible.
          </p>
        </el-form-item>

        <el-divider />

        <!-- SHOP INFORMATION -->
        <div class="settings-section">
          <h3>Shop Information</h3>
          <p>Manage your shop details and business information.</p>
        </div>

        <div class="settings-grid">

          <el-form-item label="Shop Name">
            <el-input v-model="settings.shopName" />
          </el-form-item>

          <el-form-item label="Phone">
            <el-input v-model="settings.phone" />
          </el-form-item>

          <el-form-item label="Address">
            <el-input v-model="settings.address" />
          </el-form-item>

          <el-form-item label="Currency">
            <el-select v-model="settings.currency">
              <el-option label="USD" value="USD" />
              <el-option label="KHR" value="KHR" />
            </el-select>
          </el-form-item>

          <el-form-item label="Tax (%)">
            <el-input-number
              v-model="settings.tax"
              :min="0"
              :max="100"
            />
          </el-form-item>

          <el-form-item label="Low Stock Alert">
            <el-input-number
              v-model="settings.lowStock"
              :min="0"
            />
          </el-form-item>

        </div>

        <el-divider />

        <!-- DARK MODE -->
        <div class="theme-setting">

          <div class="theme-info">
            <div class="theme-icon">
              <el-icon>
                <Moon v-if="settings.darkMode" />
                <Sunny v-else />
              </el-icon>
            </div>

            <div>
              <strong>Dark Mode</strong>
            </div>
          </div>

          <el-switch
            v-model="settings.darkMode"
            active-text="On"
            inactive-text="Off"
          />

        </div>

        <el-divider />

        <!-- ACTIONS -->
        <div class="actions">

          <el-button
            type="primary"
            @click="saveSettings"
          >
            Save Settings
          </el-button>

          <el-button
            type="danger"
            plain
            @click="resetSettings"
          >
            Reset Settings
          </el-button>

        </div>

      </el-form>

    </el-card>

  </div>
</template>

<style scoped>
.settings-page {
  width: 100%;
}

.settings-card {
  width: 100%;
  border-radius: 10px;
}

.settings-section {
  margin-bottom: 20px;
}

.settings-section h3 {
  margin: 0 0 6px;
  font-size: 16px;
  font-weight: 700;
}

.settings-section p {
  margin: 0;
  font-size: 13px;
  color: #9298a5;
}

.settings-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 20px;
}

.empty-message {
  margin-top: 8px;
  font-size: 12px;
  color: #9298a5;
}

.theme-setting {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 5px 0;
}

.theme-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.theme-icon {
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: #fff1eb;
  color: #f2480f;
  font-size: 19px;
}

.actions {
  display: flex;
  gap: 10px;
}

@media (max-width: 768px) {
  .settings-grid {
    grid-template-columns: 1fr;
  }
}
</style>

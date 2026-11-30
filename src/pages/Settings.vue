
<script setup>
import { ref, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const defaultSettings = {
  shopName: 'My Mini Shop',
  phone: '012345678',
  address: 'Phnom Penh, Cambodia',
  currency: 'USD',
  tax: 10,
  lowStock: 5,
  darkMode: false
}

const settings = ref({ ...defaultSettings })

// Apply Theme
const applyTheme = (dark) => {
  document.documentElement.classList.toggle('dark', dark)
  document.body.classList.toggle('dark-mode', dark)
}

// Load Settings
onMounted(() => {
  try {
    const savedSettings = localStorage.getItem('shopSettings')

    if (savedSettings) {
      settings.value = {
        ...defaultSettings,
        ...JSON.parse(savedSettings)
      }
    }
  } catch (error) {
    console.error('Cannot load settings:', error)
    settings.value = { ...defaultSettings }
  }

  applyTheme(settings.value.darkMode)
})

// Watch Dark Mode
watch(
  () => settings.value.darkMode,
  (newValue) => {
    applyTheme(newValue)
  }
)

// Save Settings
const saveSettings = () => {
  localStorage.setItem(
    'shopSettings',
    JSON.stringify(settings.value)
  )

  applyTheme(settings.value.darkMode)

  ElMessage.success('Settings saved successfully!')
}

// Reset Settings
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

    settings.value = { ...defaultSettings }

    localStorage.removeItem('shopSettings')

    applyTheme(false)

    ElMessage.success('Settings reset successfully!')
  } catch {
    // User cancelled
  }
}
</script>

<template>
  <div class="settings-page">

    <!-- <div class="settings-header">
      <div>
        <span class="settings-label">CONFIGURATION</span>
        <h2>System Settings</h2>
        <p>Manage your shop information and preferences.</p>
      </div>
    </div> -->

    <el-card class="settings-card" shadow="never">

      <div class="settings-section">
        <h3>Shop Information</h3>
        <p>Manage your shop details and business information.</p>
      </div>

      <el-form label-position="top">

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

        <!-- <div class="settings-section"> -->
          <!-- <h3>System Preferences</h3> -->
          <!-- <p>Customize your dashboard appearance.</p> -->
        <!-- </div> -->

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
              <!-- <p>
                {{ settings.darkMode
                  ? 'Dark theme is enabled'
                  : 'Light theme is enabled' }}
              </p> -->
            </div>
          </div>

          <el-switch
            v-model="settings.darkMode"
            active-text="On"
            inactive-text="Off"
          />
        </div>

        <el-divider />

        <div class="actions">
          <el-button type="primary" @click="saveSettings">
            Save Settings
          </el-button>

          <el-button type="danger" plain @click="resetSettings">
            Reset Settings
          </el-button>
        </div>

      </el-form>
    </el-card>
  </div>
</template>

<script>
import { Moon, Sunny } from '@element-plus/icons-vue'
export default {
  components: { Moon, Sunny }
}
</script>

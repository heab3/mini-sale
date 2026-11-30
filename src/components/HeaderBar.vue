
<script setup>
import { Search, Bell } from '@element-plus/icons-vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const pageTitle = () => {
  if (route.path === '/') return 'Dashboard'

  return route.path
    .split('/')
    .filter(Boolean)[0]
    .replace('-', ' ')
    .replace(/\b\w/g, letter => letter.toUpperCase())
}
</script>

<!-- <template> -->
  <!-- <header class="header-bar"> -->
    <!-- <div class="header-info"> -->
      <!-- <h2>{{ pageTitle() }}</h2> -->
      <!-- <p>Welcome back to Sale Mini System</p> -->
    <!-- </div> -->

    <!-- <div class="header-actions"> -->
      <!-- <el-input -->
        placeholder="Search..."
        class="search-box"
      >
        <!-- <template #prefix> -->
          <!-- <el-icon><Search /></el-icon> -->
        <!-- </template> -->
      <!-- </el-input> -->

      <!-- <el-button circle class="notification-btn"> -->
        <!-- <el-icon><Bell /></el-icon> -->
      <!-- </el-button> -->

      <!-- <el-avatar class="admin-avatar">AD</el-avatar> -->
    <!-- </div> -->
  <!-- </header> -->
<!-- </template> -->






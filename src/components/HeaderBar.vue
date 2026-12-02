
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


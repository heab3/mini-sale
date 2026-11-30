
<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { store } from '../data/store'

import {
  Plus,
  Money,
  ShoppingCart,
  User,
  Goods,
  Briefcase,
  Shop,
  Tickets,
  CreditCard
} from '@element-plus/icons-vue'

const router = useRouter()

// Prevent errors when store data is empty
const sales = computed(() =>
  Array.isArray(store.sales) ? store.sales : []
)

// Calculate completed revenue
const totalRevenue = computed(() => {
  return sales.value
    .filter(sale => sale.status === 'Completed')
    .reduce(
      (sum, sale) => sum + Number(sale.grandTotal || 0),
      0
    )
})

// Dashboard statistics
const stats = computed(() => [
  {
    title: 'Total Revenue',
    value: `$${totalRevenue.value.toLocaleString()}`,
    icon: Money,
    color: '#6366f1',
    path: '/sales'
  },
  {
    title: 'Total Sales',
    value: sales.value.length,
    icon: ShoppingCart,
    color: '#0ea5e9',
    path: '/sales'
  },
  {
    title: 'Customers',
    value: store.customers?.length ?? 0,
    icon: User,
    color: '#10b981',
    path: '/customers'
  },
  {
    title: 'Products',
    value: store.items?.length ?? 0,
    icon: Goods,
    color: '#f59e0b',
    path: '/items'
  }
])

// Recent sales
const recentSales = computed(() =>
  sales.value.slice(0, 5)
)

// Business overview
const overview = computed(() => [
  {
    title: 'Employees',
    value: store.employees?.length ?? 0,
    icon: Briefcase
  },
  {
    title: 'Vendors',
    value: store.vendors?.length ?? 0,
    icon: Shop
  },
  {
    title: 'Purchases',
    value: store.purchases?.length ?? 0,
    icon: Tickets
  },
  {
    title: 'Payments',
    value: store.payments?.length ?? 0,
    icon: CreditCard
  }
])

function goTo(path) {
  router.push(path)
}

function getStatusType(status) {
  if (status === 'Completed') return 'success'
  if (status === 'Pending') return 'warning'
  if (status === 'Cancelled') return 'danger'
  return 'info'
}
</script>

<template>
  <div class="dashboard">

    <!-- Welcome Section -->
    <div class="welcome-section">
      <div>
        <h1>Dashboard Overview</h1>
        <p>Welcome back, Admin User!</p>
      </div>

      <el-button
        type="primary"
        size="large"
        @click="goTo('/sales')"
      >
        <el-icon><Plus /></el-icon>
        New Sale
      </el-button>
    </div>

    <!-- Statistics Cards -->
    <div class="stats-grid">
      <el-card
        v-for="stat in stats"
        :key="stat.title"
        shadow="hover"
        class="stat-card"
        @click="goTo(stat.path)"
      >
        <div class="stat-content">
          <div>
            <p class="stat-title">{{ stat.title }}</p>
            <h2>{{ stat.value }}</h2>
            <!-- <span class="stat-description">
              Business statistics
            </span> -->
          </div>

          <div
            class="stat-icon"
            :style="{ background: stat.color }"
          >
            <el-icon size="26">
              <component :is="stat.icon" />
            </el-icon>
          </div>
        </div>
      </el-card>
    </div>

    <!-- Main Content -->
    <el-row :gutter="20">

      <!-- Recent Sales -->
      <el-col :xs="24" :lg="16">
        <el-card shadow="never" class="sales-card">

          <template #header>
            <div class="card-header">
              <h3>Recent Sales</h3>

              <el-button
                text
                type="primary"
                @click="goTo('/sales')"
              >
                View All
              </el-button>
            </div>
          </template>

          <el-table
            :data="recentSales"
            stripe
            style="width: 100%"
            empty-text="No sales available"
          >
            <el-table-column
              prop="saleNumber"
              label="Sale ID"
              min-width="110"
            />

            <el-table-column
              prop="customer"
              label="Customer"
              min-width="130"
            />

            <el-table-column
              label="Amount"
              min-width="110"
            >
              <template #default="scope">
                ${{
                  Number(scope.row.grandTotal || 0).toFixed(2)
                }}
              </template>
            </el-table-column>

            <el-table-column
              label="Status"
              min-width="120"
            >
              <template #default="scope">
                <el-tag :type="getStatusType(scope.row.status)">
                  {{ scope.row.status || 'Unknown' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>

        </el-card>
      </el-col>

      <!-- Business Overview -->
      <el-col :xs="24" :lg="8">
        <el-card shadow="never" class="overview-card">

          <h3>Business Overview</h3>

          <div
            v-for="item in overview"
            :key="item.title"
            class="overview-item"
          >
            <div class="overview-left">
              <div class="overview-icon">
                <el-icon size="20">
                  <component :is="item.icon" />
                </el-icon>
              </div>

              <span>{{ item.title }}</span>
            </div>

            <strong>{{ item.value }}</strong>
          </div>

        </el-card>
      </el-col>

    </el-row>
  </div>
</template>

<style scoped>

</style>

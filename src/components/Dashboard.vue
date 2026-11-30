
<script setup>
import { ref, computed, reactive } from 'vue'
import { ElMessage } from 'element-plus'

import {
  Money,
  ShoppingCart,
  User,
  Goods,
  Plus,
  TrendCharts,
  ArrowUp,
  Calendar,
  Download,
  MoreFilled
} from '@element-plus/icons-vue'

// ==============================
// Dashboard Statistics
// ==============================

const stats = [
  {
    title: 'Total Sales',
    value: '$12,580',
    change: '+12.5%',
    icon: Money,
    color: '#6366f1',
    background: '#eef2ff'
  },
  {
    title: 'Total Orders',
    value: '248',
    change: '+8.2%',
    icon: ShoppingCart,
    color: '#0ea5e9',
    background: '#e0f2fe'
  },
  {
    title: 'Customers',
    value: '156',
    change: '+15.4%',
    icon: User,
    color: '#10b981',
    background: '#d1fae5'
  },
  {
    title: 'Products',
    value: '320',
    change: '+2.1%',
    icon: Goods,
    color: '#f59e0b',
    background: '#fef3c7'
  }
]

// ==============================
// Sales Chart Data
// ==============================

const salesChart = [
  { month: 'Jan', sales: 35 },
  { month: 'Feb', sales: 55 },
  { month: 'Mar', sales: 45 },
  { month: 'Apr', sales: 75 },
  { month: 'May', sales: 60 },
  { month: 'Jun', sales: 90 },
  { month: 'Jul', sales: 70 }
]

const chartPeriod = ref('Last 7 Months')

// ==============================
// Recent Sales
// ==============================

const recentSales = ref([
  {
    id: 'SALE-001',
    customer: 'Dara',
    date: '2026-11-19',
    amount: 120,
    status: 'Completed'
  },
  {
    id: 'SALE-002',
    customer: 'Sokha',
    date: '2026-11-19',
    amount: 85,
    status: 'Pending'
  },
  {
    id: 'SALE-003',
    customer: 'John',
    date: '2026-11-18',
    amount: 250,
    status: 'Completed'
  },
  {
    id: 'SALE-004',
    customer: 'Anna',
    date: '2026-11-18',
    amount: 45,
    status: 'Cancelled'
  }
])

// ==============================
// Calculate Total Sales
// ==============================

const totalSales = computed(() => {
  return recentSales.value
    .filter(sale => sale.status === 'Completed')
    .reduce((total, sale) => total + sale.amount, 0)
})

// ==============================
// New Sale Dialog
// ==============================

const dialogVisible = ref(false)

const saleForm = reactive({
  customer: '',
  amount: 0,
  status: 'Pending'
})

function openNewSale() {
  saleForm.customer = ''
  saleForm.amount = 0
  saleForm.status = 'Pending'

  dialogVisible.value = true
}

function saveSale() {
  if (!saleForm.customer.trim()) {
    ElMessage.warning('Please enter customer name')
    return
  }

  if (saleForm.amount <= 0) {
    ElMessage.warning('Please enter a valid amount')
    return
  }

  const newId = `SALE-${String(
    recentSales.value.length + 1
  ).padStart(3, '0')}`

  recentSales.value.unshift({
    id: newId,
    customer: saleForm.customer.trim(),
    date: new Date().toISOString().slice(0, 10),
    amount: Number(saleForm.amount),
    status: saleForm.status
  })

  dialogVisible.value = false

  ElMessage.success('New sale added successfully')
}

// ==============================
// Status Colors
// ==============================

function getStatusType(status) {
  const types = {
    Completed: 'success',
    Pending: 'warning',
    Cancelled: 'danger'
  }

  return types[status] || 'info'
}

// ==============================
// Line Chart Coordinates
// ==============================

const chartPoints = computed(() => {
  const width = 700
  const height = 240

  return salesChart.map((item, index) => ({
    ...item,
    x: (index / (salesChart.length - 1)) * width,
    y: height - (item.sales / 100) * height
  }))
})

const linePath = computed(() => {
  const points = chartPoints.value

  return points.map((point, index) => {
    if (index === 0) {
      return `M ${point.x} ${point.y}`
    }

    const previous = points[index - 1]
    const middleX = (previous.x + point.x) / 2

    return `C ${middleX} ${previous.y}, ${middleX} ${point.y}, ${point.x} ${point.y}`
  }).join(' ')
})

const areaPath = computed(() => {
  const points = chartPoints.value

  return `${linePath.value}
    L 700 240
    L 0 240
    Z`
})
</script>

<template>
  <div class="dashboard">

    <!-- Welcome -->
    <div class="welcome-section">
      <div>
        <span class="welcome-label">OVERVIEW</span>
        <h1>Dashboard Overview</h1>
        <p>Welcome back! Here's what's happening with your business.</p>
      </div>

      <div class="welcome-actions">
        <el-button class="date-btn">
          <el-icon><Calendar /></el-icon>
          November 2026
        </el-button>

        <el-button
          type="primary"
          class="new-sale-btn"
          @click="openNewSale"
        >
          <el-icon><Plus /></el-icon>
          New Sale
        </el-button>
      </div>
    </div>

    <!-- Statistics -->
    <div class="stats-grid">
      <el-card
        v-for="stat in stats"
        :key="stat.title"
        class="stat-card"
        shadow="never"
      >
        <div class="stat-top">
          <div>
            <p class="stat-title">{{ stat.title }}</p>
            <h2>{{ stat.value }}</h2>
          </div>

          <div
            class="stat-icon"
            :style="{
              color: stat.color,
              background: stat.background
            }"
          >
            <el-icon :size="25">
              <component :is="stat.icon" />
            </el-icon>
          </div>
        </div>

        <div class="stat-footer">
          <span class="stat-change">
            <el-icon><ArrowUp /></el-icon>
            {{ stat.change }}
          </span>
          <span>vs last month</span>
        </div>
      </el-card>
    </div>

    <!-- Chart -->
    <el-card class="chart-card" shadow="never">

      <div class="chart-header">
        <div>
          <span class="section-label">ANALYTICS</span>
          <h3>Sales Overview</h3>
          <p>Monitor your sales performance over time</p>
        </div>

        <el-select
          v-model="chartPeriod"
          class="period-select"
        >
          <el-option label="Last 7 Months" value="Last 7 Months" />
          <el-option label="Last 12 Months" value="Last 12 Months" />
        </el-select>
      </div>

      <div class="chart-summary">
        <div>
          <span>Total Revenue</span>
          <h2>$12,580.00</h2>
          <div class="growth">
            <el-icon><ArrowUp /></el-icon>
            12.5% compared to last month
          </div>
        </div>

        <div class="chart-badge">
          <el-icon><TrendCharts /></el-icon>
        </div>
      </div>

      <!-- Smooth Line Chart -->
      <div class="line-chart">

        <div class="chart-y-labels">
          <span>$10k</span>
          <span>$7.5k</span>
          <span>$5k</span>
          <span>$2.5k</span>
          <span>$0</span>
        </div>

        <div class="chart-main">
          <svg
            viewBox="0 0 700 260"
            preserveAspectRatio="none"
            class="sales-svg"
          >
            <defs>
              <linearGradient
                id="salesGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stop-color="#6366f1" stop-opacity=".25" />
                <stop offset="100%" stop-color="#6366f1" stop-opacity="0" />
              </linearGradient>
            </defs>

            <g class="chart-grid-lines">
              <line x1="0" y1="0" x2="700" y2="0" />
              <line x1="0" y1="60" x2="700" y2="60" />
              <line x1="0" y1="120" x2="700" y2="120" />
              <line x1="0" y1="180" x2="700" y2="180" />
              <line x1="0" y1="240" x2="700" y2="240" />
            </g>

            <path
              :d="areaPath"
              fill="url(#salesGradient)"
            />

            <path
              :d="linePath"
              fill="none"
              stroke="#6366f1"
              stroke-width="3.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              vector-effect="non-scaling-stroke"
            />

            <g v-for="point in chartPoints" :key="point.month">
              <circle
                :cx="point.x"
                :cy="point.y"
                r="5"
                fill="#ffffff"
                stroke="#6366f1"
                stroke-width="3"
                vector-effect="non-scaling-stroke"
              />
            </g>
          </svg>

          <div class="chart-x-labels">
            <span v-for="item in salesChart" :key="item.month">
              {{ item.month }}
            </span>
          </div>
        </div>
      </div>
    </el-card>

    <!-- Recent Sales -->
    <el-card class="sales-card" shadow="never">

      <div class="sales-header">
        <div>
          <span class="section-label">TRANSACTIONS</span>
          <h3>Recent Sales</h3>
          <p>Latest transactions from your store</p>
        </div>

        <el-button text type="primary">
          View All
        </el-button>
      </div>

      <el-table
        :data="recentSales"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="Sale ID" min-width="130" />

        <el-table-column label="Customer" min-width="150">
          <template #default="scope">
            <div class="customer-cell">
              <div class="customer-avatar">
                {{ scope.row.customer.charAt(0).toUpperCase() }}
              </div>
              <strong>{{ scope.row.customer }}</strong>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="date" label="Date" min-width="130" />

        <el-table-column label="Amount" min-width="130">
          <template #default="scope">
            <strong class="amount">
              ${{ scope.row.amount.toFixed(2) }}
            </strong>
          </template>
        </el-table-column>

        <el-table-column label="Status" min-width="130">
          <template #default="scope">
            <el-tag
              :type="getStatusType(scope.row.status)"
              effect="light"
              round
            >
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- Total Completed Sales -->
    <el-card class="total-card" shadow="never">
      <div class="total-content">
        <div class="total-left">
          <div class="total-icon">
            <el-icon :size="25"><Money /></el-icon>
          </div>

          <div>
            <h3>Completed Sales</h3>
            <p>Total from completed transactions</p>
          </div>
        </div>

        <h2>${{ totalSales.toFixed(2) }}</h2>
      </div>
    </el-card>

    <!-- New Sale Dialog -->
    <el-dialog
      v-model="dialogVisible"
      title="Create New Sale"
      width="450px"
      destroy-on-close
    >
      <el-form label-position="top">

        <el-form-item label="Customer Name">
          <el-input
            v-model="saleForm.customer"
            placeholder="Enter customer name"
          />
        </el-form-item>

        <el-form-item label="Sale Amount">
          <el-input-number
            v-model="saleForm.amount"
            :min="0"
            :precision="2"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="Status">
          <el-select v-model="saleForm.status" style="width: 100%">
            <el-option label="Completed" value="Completed" />
            <el-option label="Pending" value="Pending" />
            <el-option label="Cancelled" value="Cancelled" />
          </el-select>
        </el-form-item>

      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">
          Cancel
        </el-button>

        <el-button type="primary" @click="saveSale">
          Save Sale
        </el-button>
      </template>
    </el-dialog>

  </div>
</template>

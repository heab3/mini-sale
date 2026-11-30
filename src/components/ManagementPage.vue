
<script setup>
import { computed, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

import {
  Plus,
  Search,
  Edit,
  Delete
} from '@element-plus/icons-vue'

import { store } from '../data/store'
import { modules } from '../data/modules'

const props = defineProps({
  moduleKey: {
    type: String,
    required: true
  }
})

// Configuration
const config = computed(() => modules[props.moduleKey])
const records = computed(() => store[props.moduleKey] || [])

// States
const search = ref('')
const dialogVisible = ref(false)
const editing = ref(false)
const currentId = ref(null)

const currentPage = ref(1)
const pageSize = ref(5)

const form = reactive({})

// Search
const filteredRecords = computed(() => {
  const keyword = search.value.toLowerCase().trim()

  if (!keyword) return records.value

  return records.value.filter(record =>
    Object.values(record).some(value =>
      String(value ?? '').toLowerCase().includes(keyword)
    )
  )
})

// Pagination
const paginatedRecords = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value

  return filteredRecords.value.slice(
    start,
    start + pageSize.value
  )
})

// Open Add Dialog
function openAdd() {
  editing.value = false
  currentId.value = null

  Object.keys(form).forEach(key => delete form[key])

  config.value.fields.forEach(field => {
    form[field.prop] = field.type === 'number' ? 0 : ''
  })

  dialogVisible.value = true
}

// Open Edit Dialog
function openEdit(row) {
  editing.value = true
  currentId.value = row.id

  Object.keys(form).forEach(key => delete form[key])
  Object.assign(form, row)

  dialogVisible.value = true
}

// Save Record
function saveRecord() {
  const missing = config.value.fields.find(field =>
    field.required &&
    !String(form[field.prop] ?? '').trim()
  )

  if (missing) {
    ElMessage.warning(`${missing.label} is required`)
    return
  }

  if (editing.value) {
    const index = records.value.findIndex(
      record => record.id === currentId.value
    )

    if (index !== -1) {
      Object.assign(records.value[index], { ...form })
    }

    ElMessage.success('Record updated successfully')
  } else {
    const newId = records.value.length
      ? Math.max(...records.value.map(item => item.id)) + 1
      : 1

    records.value.unshift({
      id: newId,
      ...form
    })

    ElMessage.success('Record added successfully')
  }

  dialogVisible.value = false
  currentPage.value = 1
}

// Delete Record
async function deleteRecord(row) {
  try {
    await ElMessageBox.confirm(
      `Are you sure you want to delete this record?`,
      'Delete Confirmation',
      {
        confirmButtonText: 'Delete',
        cancelButtonText: 'Cancel',
        type: 'warning',
        distinguishCancelAndClose: true
      }
    )

    const index = records.value.findIndex(
      record => record.id === row.id
    )

    if (index !== -1) {
      records.value.splice(index, 1)
    }

    ElMessage.success('Record deleted successfully')

    if (
      paginatedRecords.value.length === 0 &&
      currentPage.value > 1
    ) {
      currentPage.value--
    }
  } catch {
    // User cancelled
  }
}

// Search Handler
function handleSearch() {
  currentPage.value = 1
}
</script>

<template>
  <div class="management-page">

    <!-- Page Heading -->
    <div class="management-heading">
      <div>
        <h1>{{ config.title }}</h1>
        <p>{{ config.description }}</p>
      </div>

      <el-button
        type="primary"
        class="add-button"
        @click="openAdd"
      >
        <el-icon><Plus /></el-icon>
        Add {{ config.title }}
      </el-button>
    </div>

    <!-- Management Card -->
    <el-card shadow="never" class="management-card">

      <!-- Toolbar -->
      <div class="table-toolbar">
        <div>
          <h3>{{ config.title }} List</h3>
          <p>{{ filteredRecords.length }} records found</p>
        </div>

        <el-input
          v-model="search"
          placeholder="Search records..."
          clearable
          class="management-search"
          @input="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </div>

      <!-- Table -->
      <el-table
        :data="paginatedRecords"
        stripe
        style="width: 100%"
        empty-text="No records found"
      >
        <el-table-column
          prop="id"
          label="ID"
          width="75"
        />

        <el-table-column
          v-for="field in config.fields"
          :key="field.prop"
          :prop="field.prop"
          :label="field.label"
          min-width="140"
          show-overflow-tooltip
        />

        <!-- Modern Actions -->
        <el-table-column
          label="Actions"
          width="150"
          fixed="right"
          align="center"
        >
          <template #default="scope">
            <div class="action-buttons">

              <el-tooltip
                content="Edit Record"
                placement="top"
              >
                <el-button
                  class="action-btn edit-btn"
                  circle
                  @click="openEdit(scope.row)"
                >
                  <el-icon><Edit /></el-icon>
                </el-button>
              </el-tooltip>

              <el-tooltip
                content="Delete Record"
                placement="top"
              >
                <el-button
                  class="action-btn delete-btn"
                  circle
                  @click="deleteRecord(scope.row)"
                >
                  <el-icon><Delete /></el-icon>
                </el-button>
              </el-tooltip>

            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- Pagination -->
      <!-- <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[5, 10, 20]"
          :total="filteredRecords.length"
          layout="total, sizes, prev, pager, next"
          background
        />
      </div> -->

    </el-card>

    <!-- Add / Edit Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="editing ? `Edit ${config.title}` : `Add ${config.title}`"
      width="550px"
      destroy-on-close
      class="management-dialog"
    >
      <el-form label-position="top">
        <el-row :gutter="16">

          <el-col
            v-for="field in config.fields"
            :key="field.prop"
            :span="12"
          >
            <el-form-item :label="field.label">

              <el-input
                v-if="!field.type || field.type === 'text'"
                v-model="form[field.prop]"
                :placeholder="`Enter ${field.label}`"
              />

              <el-input-number
                v-else-if="field.type === 'number'"
                v-model="form[field.prop]"
                :min="0"
                :precision="2"
                style="width: 100%"
              />

              <el-date-picker
                v-else-if="field.type === 'date'"
                v-model="form[field.prop]"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="Select date"
                style="width: 100%"
              />

            </el-form-item>
          </el-col>

        </el-row>
      </el-form>

      <!-- Dialog Footer -->
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">
            Cancel
          </el-button>

          <el-button
            type="primary"
            @click="saveRecord"
          >
            {{ editing ? 'Update Record' : 'Save Record' }}
          </el-button>
        </div>
      </template>

    </el-dialog>

  </div>
</template>

<style scoped>
/* Main Page */
.management-page {
  padding: 24px;
  min-height: 100%;
}

/* Heading */
.management-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.management-heading h1 {
  font-size: 25px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 8px;
}

.management-heading p {
  color: #909399;
  font-size: 14px;
  margin: 0;
}

.add-button {
  height: 40px;
  border-radius: 9px;
  font-weight: 600;
  padding: 0 18px;
}

/* Main Card */
.management-card {
  border-radius: 14px;
  border: 1px solid #ebeef5;
}

/* Toolbar */
.table-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 22px;
}

.table-toolbar h3 {
  font-size: 17px;
  font-weight: 650;
  margin: 0 0 6px;
  color: #303133;
}

.table-toolbar p {
  font-size: 13px;
  color: #909399;
  margin: 0;
}

.management-search {
  max-width: 280px;
}

.management-search :deep(.el-input__wrapper) {
  border-radius: 9px;
  min-height: 38px;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
}

.action-btn {
  width: 34px !important;
  height: 34px !important;
  border: none !important;
  border-radius: 10px !important;
  transition: all 0.25s ease;
}

.edit-btn {
  color: #409eff !important;
  background: #ecf5ff !important;
}

.edit-btn:hover {
  color: white !important;
  background: #409eff !important;
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(64, 158, 255, 0.25);
}

.delete-btn {
  color: #f56c6c !important;
  background: #fef0f0 !important;
}

.delete-btn:hover {
  color: white !important;
  background: #f56c6c !important;
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(245, 108, 108, 0.25);
}

/* Pagination */
.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding: 20px 0 4px;
  border-top: 1px solid #ebeef5;
  margin-top: 16px;
}

/* Dialog */
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.management-dialog {
  border-radius: 14px;
}

/* Responsive */
@media (max-width: 768px) {
  .management-page {
    padding: 14px;
  }

  .management-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .table-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .management-search {
    max-width: 100%;
  }

  .pagination-wrapper {
    justify-content: flex-start;
    overflow-x: auto;
  }
}
</style>

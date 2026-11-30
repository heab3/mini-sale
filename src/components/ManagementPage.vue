
<script setup>
import { computed, reactive, ref, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

import {
  Plus,
  Search,
  Edit,
  Delete
} from '@element-plus/icons-vue'

import {
  store,
  generateModuleId,
  generateBranchId
} from '../data/store'

import { modules } from '../data/modules'

const props = defineProps({
  moduleKey: {
    type: String,
    required: true
  }
})

// ========================================
// CONFIGURATION
// ========================================

const config = computed(() => modules[props.moduleKey])
const records = computed(() => store[props.moduleKey] || [])

// ========================================
// STATE
// ========================================

const search = ref('')
const dialogVisible = ref(false)
const editing = ref(false)
const currentId = ref(null)
const formRef = ref(null)

const currentPage = ref(1)
const pageSize = ref(5)

const form = reactive({})

// ========================================
// HELPER FUNCTIONS
// ========================================

// Unique record key
function getRecordKey(record) {
  return record?._key ?? record?._id ?? record?.id
}

// Get current local date
function getToday() {
  const date = new Date()

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

// ========================================
// VALIDATION
// ========================================

const formRules = computed(() => {
  const rules = {}

  if (!config.value) return rules

  config.value.fields.forEach(field => {
    const fieldRules = []

    // Required validation
    if (field.required) {
      fieldRules.push({
        validator: (rule, value, callback) => {
          const empty =
            value === null ||
            value === undefined ||
            (typeof value === 'string' && !value.trim())

          if (empty) {
            callback(new Error(`${field.label} is required`))
          } else {
            callback()
          }
        },
        trigger: ['blur', 'change']
      })
    }

    // Unique validation
    if (field.unique) {
      fieldRules.push({
        validator: (rule, value, callback) => {
          if (
            value === null ||
            value === undefined ||
            !String(value).trim()
          ) {
            callback()
            return
          }

          const duplicate = records.value.some(record => {
            const sameValue =
              String(record[field.prop] ?? '').trim().toLowerCase() ===
              String(value).trim().toLowerCase()

            const sameRecord =
              editing.value &&
              getRecordKey(record) === currentId.value

            return sameValue && !sameRecord
          })

          if (duplicate) {
            callback(new Error(`${field.label} already exists`))
          } else {
            callback()
          }
        },
        trigger: ['blur', 'change']
      })
    }

    if (fieldRules.length) {
      rules[field.prop] = fieldRules
    }
  })

  return rules
})

// ========================================
// SEARCH
// ========================================

const filteredRecords = computed(() => {
  const keyword = search.value.toLowerCase().trim()

  if (!keyword) return records.value

  return records.value.filter(record =>
    Object.values(record).some(value =>
      String(value ?? '').toLowerCase().includes(keyword)
    )
  )
})

// ========================================
// PAGINATION
// ========================================

const paginatedRecords = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value

  return filteredRecords.value.slice(
    start,
    start + pageSize.value
  )
})

// ========================================
// CLEAR FORM
// ========================================

function clearForm() {
  Object.keys(form).forEach(key => delete form[key])
}

// ========================================
// OPEN ADD
// ========================================

async function openAdd() {
  editing.value = false
  currentId.value = null

  clearForm()

  config.value.fields.forEach(field => {
    if (field.autoGenerate) return

    // Receipt: automatically use current date
    if (
      props.moduleKey === 'receipts' &&
      field.prop === 'tranDate'
    ) {
      form[field.prop] = getToday()
      return
    }

    // Other fields use configured default value
    form[field.prop] =
      field.defaultValue ??
      (field.type === 'number' ? null : '')
  })

  dialogVisible.value = true

  await nextTick()
  formRef.value?.clearValidate()
}

// ========================================
// OPEN EDIT
// ========================================

async function openEdit(row) {
  editing.value = true
  currentId.value = getRecordKey(row)

  clearForm()

  // Keep original values, including original receipt date
  Object.assign(form, row)

  dialogVisible.value = true

  await nextTick()
  formRef.value?.clearValidate()
}

// ========================================
// SAVE RECORD
// ========================================

async function saveRecord() {
  if (!formRef.value) return

  try {
    await formRef.value.validate()

    if (editing.value) {
      // Update existing record
      const index = records.value.findIndex(
        record => getRecordKey(record) === currentId.value
      )

      if (index !== -1) {
        Object.assign(records.value[index], { ...form })
      }

      ElMessage.success('Record updated successfully')

    } else {
      // Create new record
      const newRecord = {
        ...form,
        _key: crypto.randomUUID()
      }

      // Automatically generate configured IDs
      config.value.fields.forEach(field => {
        if (!field.autoGenerate) return

        if (field.prop === '_id') {
          newRecord._id = generateModuleId(props.moduleKey)
        }

        if (field.prop === 'branchId') {
          newRecord.branchId = generateBranchId()
        }
      })

      records.value.unshift(newRecord)

      ElMessage.success('Record added successfully')
    }

    dialogVisible.value = false
    currentPage.value = 1

    clearForm()

  } catch (error) {
    // Validation error
  }
}

// ========================================
// DELETE RECORD
// ========================================

async function deleteRecord(row) {
  try {
    await ElMessageBox.confirm(
      'Are you sure you want to delete this record?',
      'Delete Confirmation',
      {
        confirmButtonText: 'Delete',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }
    )

    const index = records.value.findIndex(
      record => getRecordKey(record) === getRecordKey(row)
    )

    if (index !== -1) {
      records.value.splice(index, 1)
    }

    ElMessage.success('Record deleted successfully')

    if (paginatedRecords.value.length === 0 && currentPage.value > 1) {
      currentPage.value--
    }

  } catch {
    // User cancelled
  }
}

// ========================================
// SEARCH HANDLER
// ========================================

function handleSearch() {
  currentPage.value = 1
}

// ========================================
// PAGINATION HANDLERS
// ========================================

function handleSizeChange(size) {
  pageSize.value = size
  currentPage.value = 1
}

function handleCurrentChange(page) {
  currentPage.value = page
}
</script>

<template>
  <div class="management-page">

    <!-- ================================== -->
    <!-- HEADER -->
    <!-- ================================== -->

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

    <!-- ================================== -->
    <!-- MAIN CARD -->
    <!-- ================================== -->

    <el-card shadow="never" class="management-card">

      <!-- TOOLBAR -->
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

      <!-- ================================== -->
      <!-- TABLE -->
      <!-- ================================== -->

      <el-table
        :data="paginatedRecords"
        stripe
        style="width: 100%"
        empty-text="No records found"
        :row-key="getRecordKey"
      >

        <!-- Dynamic Columns -->
        <el-table-column
          v-for="field in config.fields"
          :key="field.prop"
          :prop="field.prop"
          :label="field.label"
          min-width="140"
          show-overflow-tooltip
        >

          <!-- Status Tag -->
          <template
            v-if="field.prop === 'status'"
            #default="scope"
          >
            <el-tag
              :type="scope.row.status === 'Active' ? 'success' : 'danger'"
              effect="light"
              round
            >
              {{ scope.row.status }}
            </el-tag>
          </template>

        </el-table-column>

        <!-- Actions -->
        <el-table-column
          label="Actions"
          width="150"
          fixed="right"
          align="center"
        >

          <template #default="scope">
            <div class="action-buttons">

              <el-tooltip content="Edit Record" placement="top">
                <el-button
                  class="action-btn edit-btn"
                  circle
                  @click="openEdit(scope.row)"
                >
                  <el-icon><Edit /></el-icon>
                </el-button>
              </el-tooltip>

              <el-tooltip content="Delete Record" placement="top">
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

      <!-- ================================== -->
      <!-- PAGINATION -->
      <!-- ================================== -->

      <div class="pagination-wrapper">

        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[5, 10, 20, 50]"
          :total="filteredRecords.length"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />

      </div>

    </el-card>

    <!-- ================================== -->
    <!-- ADD / EDIT DIALOG -->
    <!-- ================================== -->

    <el-dialog
      v-model="dialogVisible"
      :title="editing ? `Edit ${config.title}` : `Add ${config.title}`"
      width="550px"
      destroy-on-close
      class="management-dialog"
    >

      <el-form
        ref="formRef"
        :model="form"
        :rules="formRules"
        label-position="top"
      >

        <el-row :gutter="16">

          <!-- Hide auto-generated fields -->
          <el-col
            v-for="field in config.fields.filter(field => !field.autoGenerate)"
            :key="field.prop"
            :span="12"
          >

            <el-form-item
              :label="field.label"
              :prop="field.prop"
              :required="field.required"
            >

              <!-- SELECT -->
              <el-select
                v-if="field.type === 'select'"
                v-model="form[field.prop]"
                :placeholder="`Select ${field.label}`"
                clearable
                style="width: 100%"
              >

                <el-option
                  v-for="option in field.options || []"
                  :key="option"
                  :label="option"
                  :value="option"
                />

              </el-select>

              <!-- RADIO -->
              <el-radio-group
                v-else-if="field.type === 'radio'"
                v-model="form[field.prop]"
              >

                <el-radio
                  v-for="option in field.options || []"
                  :key="option"
                  :value="option"
                >
                  {{ option }}
                </el-radio>

              </el-radio-group>

              <!-- NUMBER -->
              <el-input-number
                v-else-if="field.type === 'number'"
                v-model="form[field.prop]"
                :min="0"
                :precision="2"
                controls-position="right"
                style="width: 100%"
              />

              <!-- DATE -->
              <el-date-picker
                v-else-if="field.type === 'date'"
                v-model="form[field.prop]"
                type="date"
                value-format="YYYY-MM-DD"
                format="DD/MM/YYYY"
                :placeholder="`Select ${field.label}`"
                clearable
                style="width: 100%"
              />

              <!-- TEXTAREA -->
              <el-input
                v-else-if="field.type === 'textarea'"
                v-model="form[field.prop]"
                type="textarea"
                :rows="3"
                :placeholder="`Enter ${field.label}`"
              />

              <!-- DEFAULT TEXT -->
              <el-input
                v-else
                v-model="form[field.prop]"
                :placeholder="`Enter ${field.label}`"
                clearable
              />

            </el-form-item>

          </el-col>

        </el-row>

      </el-form>

      <!-- DIALOG FOOTER -->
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
/* ========================================
   PAGE
======================================== */

.management-page {
  padding: 24px;
  min-height: 100%;
}

/* ========================================
   HEADER
======================================== */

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

/* ========================================
   CARD
======================================== */

.management-card {
  border-radius: 14px;
  border: 1px solid #ebeef5;
}

/* ========================================
   TOOLBAR
======================================== */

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

/* ========================================
   ACTION BUTTONS
======================================== */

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

/* ========================================
   PAGINATION
======================================== */

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding: 20px 0 4px;
  border-top: 1px solid #ebeef5;
  margin-top: 16px;
}

/* ========================================
   DIALOG
======================================== */

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.management-dialog {
  border-radius: 14px;
}

/* ========================================
   RESPONSIVE
======================================== */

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

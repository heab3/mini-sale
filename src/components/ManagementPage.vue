
<script setup>
import { computed, reactive, ref, watch } from 'vue'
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

// =====================================
// 1. BASIC DATA
// =====================================

const config = computed(() => modules[props.moduleKey] || {})

const records = computed(() => {
  return store[props.moduleKey] || []
})

const dialogVisible = ref(false)
const isEditing = ref(false)
const currentId = ref(null)
const search = ref('')
const currentPage = ref(1)
const pageSize = ref(5)
const formRef = ref(null)

const form = reactive({})

// =====================================
// 2. DATE
// =====================================

const getToday = () => {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

// =====================================
// 3. FORM FIELDS
// =====================================

const visibleFields = computed(() => {
  return (config.value.fields || []).filter(field => {
    return !field.autoGenerate && !field.hidden
  })
})

const getDefaultValue = (field) => {
  if (field.defaultValue !== undefined) {
    return field.defaultValue
  }

  if (field.prop === 'status') {
    return 'Active'
  }

  if (
    ['receipts', 'payments'].includes(props.moduleKey) &&
    field.prop === 'tranDate'
  ) {
    return getToday()
  }

  if (field.type === 'number') {
    return 0
  }

  return ''
}

const resetForm = () => {
  Object.keys(form).forEach(key => {
    delete form[key]
  })

  visibleFields.value.forEach(field => {
    form[field.prop] = getDefaultValue(field)
  })
}

// =====================================
// 4. SEARCH
// =====================================

const filteredRecords = computed(() => {
  const keyword = search.value.trim().toLowerCase()

  if (!keyword) {
    return records.value
  }

  return records.value.filter(record => {
    return Object.values(record).some(value => {
      return String(value ?? '')
        .toLowerCase()
        .includes(keyword)
    })
  })
})

// =====================================
// 5. PAGINATION
// =====================================

const totalRecords = computed(() => filteredRecords.value.length)

const paginatedRecords = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value

  return filteredRecords.value.slice(
    start,
    start + pageSize.value
  )
})

watch(search, () => {
  currentPage.value = 1
})

// =====================================
// 6. TABLE FIELDS
// =====================================

const tableFields = computed(() => {
  return (config.value.fields || []).filter(field => {
    return (
      !field.autoGenerate &&
      !field.hidden &&
      field.showInTable !== false
    )
  })
})

const getFieldLabel = (field) => {
  return field.label || field.prop
}

const getDisplayValue = (record, field) => {
  const value = record[field.prop]

  if (value === null || value === undefined || value === '') {
    return '-'
  }

  if (field.options && Array.isArray(field.options)) {
    const option = field.options.find(item => {
      if (typeof item === 'object') {
        return item.value === value
      }

      return item === value
    })

    if (option && typeof option === 'object') {
      return option.label
    }
  }

  return value
}

// =====================================
// 7. VALIDATION
// =====================================

const rules = computed(() => {
  const result = {}

  visibleFields.value.forEach(field => {
    if (field.required) {
      result[field.prop] = [
        {
          required: true,
          message: `Please enter ${getFieldLabel(field)}`,
          trigger: ['blur', 'change']
        }
      ]
    }
  })

  return result
})

// =====================================
// 8. OPEN ADD
// =====================================

const openAdd = () => {
  isEditing.value = false
  currentId.value = null

  resetForm()

  dialogVisible.value = true
}

// =====================================
// 9. OPEN EDIT
// =====================================

const openEdit = (row) => {
  isEditing.value = true
  currentId.value = row._id

  resetForm()

  visibleFields.value.forEach(field => {
    form[field.prop] = row[field.prop] ?? getDefaultValue(field)
  })

  dialogVisible.value = true
}

// =====================================
// 10. UNIQUE VALIDATION
// =====================================

const checkUnique = () => {
  for (const field of visibleFields.value) {
    if (!field.unique) continue

    const value = String(form[field.prop] ?? '')
      .trim()
      .toLowerCase()

    if (!value) continue

    const duplicated = records.value.some(record => {
      const sameValue = String(record[field.prop] ?? '')
        .trim()
        .toLowerCase() === value

      const sameRecord = isEditing.value &&
        record._id === currentId.value

      return sameValue && !sameRecord
    })

    if (duplicated) {
      ElMessage.error(`${getFieldLabel(field)} already exists`)
      return false
    }
  }

  return true
}

// =====================================
// 11. SAVE RECORD
// =====================================

const saveRecord = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()

    if (!checkUnique()) return

    const data = { ...form }

    if (isEditing.value) {
      const index = records.value.findIndex(
        item => item._id === currentId.value
      )

      if (index !== -1) {
        records.value[index] = {
          ...records.value[index],
          ...data
        }
      }

      ElMessage.success('Updated successfully')
    } else {
      const newRecord = {
        _id: `ID-${Date.now()}`,
        ...data
      }

      records.value.unshift(newRecord)

      ElMessage.success('Created successfully')
    }

    dialogVisible.value = false
    resetForm()
  } catch (error) {
    // Element Plus validation errors are handled by the form.
  }
}

// =====================================
// 12. DELETE RECORD
// =====================================

const deleteRecord = async (row) => {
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
      item => item._id === row._id
    )

    if (index !== -1) {
      records.value.splice(index, 1)
    }

    const maxPage = Math.max(
      1,
      Math.ceil(totalRecords.value / pageSize.value)
    )

    if (currentPage.value > maxPage) {
      currentPage.value = maxPage
    }

    ElMessage.success('Deleted successfully')
  } catch (error) {
    // User cancelled.
  }
}

// =====================================
// 13. FIELD OPTIONS
// =====================================

const getOptions = (field) => {
  return (field.options || []).map(option => {
    if (typeof option === 'object') {
      return option
    }

    return {
      label: option,
      value: option
    }
  })
}
</script>

<template>
  <div class="management-page">

    <!-- PAGE HEADER -->
    <div class="page-header">
      <div>
        <h2>{{ config.title || config.label || moduleKey }}</h2>
        <p>Manage your {{ config.title || config.label || moduleKey }}</p>
      </div>

      <el-button
        type="primary"
        :icon="Plus"
        @click="openAdd"
      >
        Add New
      </el-button>
    </div>

    <!-- TOOLBAR -->
    <div class="toolbar">
      <el-input
        v-model="search"
        placeholder="Search..."
        clearable
        class="search-input"
      >
        <template #prefix>
          <el-icon>
            <Search />
          </el-icon>
        </template>
      </el-input>

      <span class="record-count">
        Total: {{ totalRecords }} records
      </span>
    </div>

    <!-- TABLE -->
    <div class="table-container">
      <el-table
        :data="paginatedRecords"
        border
        stripe
        style="width: 100%"
        empty-text="No data available"
      >

        <el-table-column
          type="index"
          label="No."
          width="70"
          align="center"
        />

        <el-table-column
          v-for="field in tableFields"
          :key="field.prop"
          :prop="field.prop"
          :label="getFieldLabel(field)"
          min-width="140"
        >
          <template #default="{ row }">

            <el-tag
              v-if="field.prop === 'status' && row.status === 'Active'"
              type="success"
            >
              Active
            </el-tag>

            <el-tag
              v-else-if="field.prop === 'status' && row.status === 'Inactive'"
              type="danger"
            >
              Inactive
            </el-tag>

            <span v-else>
              {{ getDisplayValue(row, field) }}
            </span>

          </template>
        </el-table-column>

        <!-- ACTIONS -->
        <el-table-column
          label="Actions"
          width="150"
          fixed="right"
          align="center"
        >
          <template #default="{ row }">
            <div class="action-buttons">

              <el-button
                type="primary"
                circle
                plain
                :icon="Edit"
                @click="openEdit(row)"
              />

              <el-button
                type="danger"
                circle
                plain
                :icon="Delete"
                @click="deleteRecord(row)"
              />

            </div>
          </template>
        </el-table-column>

      </el-table>
    </div>

    <!-- PAGINATION -->


    <!-- ADD / EDIT DIALOG -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEditing ? 'Edit ' + (config.label || moduleKey) : 'Add ' + (config.label || moduleKey)"
      width="600px"
      destroy-on-close
      @closed="resetForm"
    >

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        class="management-form"
      >

        <el-row :gutter="16">

          <!-- ONE FIELD PER ROW -->
          <el-col
            v-for="field in visibleFields"
            :key="field.prop"
            :span="24"
          >

            <el-form-item
              :label="getFieldLabel(field)"
              :prop="field.prop"
            >

              <!-- STATUS RADIO -->
              <el-radio-group
                v-if="field.prop === 'status'"
                v-model="form[field.prop]"
                class="status-radio"
              >
                <el-radio value="Active">
                  Active
                </el-radio>

                <el-radio value="Inactive">
                  Inactive
                </el-radio>
              </el-radio-group>

              <!-- SELECT -->
              <el-select
                v-else-if="field.type === 'select'"
                v-model="form[field.prop]"
                :placeholder="'Select ' + getFieldLabel(field)"
                style="width: 100%"
                clearable
                filterable
              >
                <el-option
                  v-for="option in getOptions(field)"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>

              <!-- RADIO -->
              <el-radio-group
                v-else-if="field.type === 'radio'"
                v-model="form[field.prop]"
              >
                <el-radio
                  v-for="option in getOptions(field)"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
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
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                placeholder="Select date"
                style="width: 100%"
              />

              <!-- TEXTAREA -->
              <el-input
                v-else-if="field.type === 'textarea'"
                v-model="form[field.prop]"
                type="textarea"
                :rows="3"
                :placeholder="'Enter ' + getFieldLabel(field)"
                resize="vertical"
              />

              <!-- DEFAULT TEXT -->
              <el-input
                v-else
                v-model="form[field.prop]"
                :placeholder="'Enter ' + getFieldLabel(field)"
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
            {{ isEditing ? 'Update' : 'Save' }}
          </el-button>

        </div>
      </template>

    </el-dialog>

  </div>
</template>



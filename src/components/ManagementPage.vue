<script setup>
import { computed, reactive, ref, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Edit, Delete } from '@element-plus/icons-vue'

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

const config = computed(() => modules[props.moduleKey] || {})
const records = computed(() => store[props.moduleKey] || [])

const search = ref('')
const dialogVisible = ref(false)
const editing = ref(false)
const currentId = ref(null)
const formRef = ref(null)

const currentPage = ref(1)
const pageSize = ref(5)

const form = reactive({})

function getRecordKey(record) {
  return record?._key ?? record?._id ?? record?.id
}

function getToday() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

// VALIDATION
const formRules = computed(() => {
  const rules = {}

  if (!config.value?.fields) return rules

  config.value.fields.forEach(field => {
    const fieldRules = []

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

// SEARCH & PAGINATION
const filteredRecords = computed(() => {
  const keyword = search.value.toLowerCase().trim()

  if (!keyword) return records.value

  return records.value.filter(record =>
    Object.values(record).some(value =>
      String(value ?? '').toLowerCase().includes(keyword)
    )
  )
})

const paginatedRecords = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value

  return filteredRecords.value.slice(
    start,
    start + pageSize.value
  )
})

function clearForm() {
  Object.keys(form).forEach(key => delete form[key])
}

// OPEN ADD FORM
async function openAdd() {
  editing.value = false
  currentId.value = null

  clearForm()

  config.value.fields?.forEach(field => {
    if (field.autoGenerate) return

    if (
      props.moduleKey === 'receipts' &&
      field.prop === 'tranDate'
    ) {
      form[field.prop] = getToday()
      return
    }

    form[field.prop] =
      field.defaultValue ??
      (field.type === 'number' ? null : '')
  })

  dialogVisible.value = true

  await nextTick()
  formRef.value?.clearValidate()
}

// OPEN EDIT FORM
async function openEdit(row) {
  editing.value = true
  currentId.value = getRecordKey(row)

  clearForm()
  Object.assign(form, row)

  dialogVisible.value = true

  await nextTick()
  formRef.value?.clearValidate()
}

// SAVE RECORD
async function saveRecord() {
  if (!formRef.value) return

  try {
    await formRef.value.validate()

    if (editing.value) {
      const index = records.value.findIndex(
        record => getRecordKey(record) === currentId.value
      )

      if (index !== -1) {
        Object.assign(records.value[index], { ...form })
      }

      ElMessage.success('Record updated successfully')
    } else {
      const newRecord = {
        ...form,
        _key: crypto.randomUUID()
      }

      config.value.fields?.forEach(field => {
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

// DELETE RECORD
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

function handleSearch() {
  currentPage.value = 1
}
</script>

<template>
  <div class="management-page">
    <!-- PAGE HEADING -->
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
        <el-icon>
          <Plus />
        </el-icon>

        Add {{ config.title }}
      </el-button>
    </div>

    <!-- TABLE CARD -->
    <el-card
      shadow="never"
      class="management-card"
    >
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
            <el-icon>
              <Search />
            </el-icon>
          </template>
        </el-input>
      </div>

      <!-- DATA TABLE -->
      <el-table
        :data="paginatedRecords"
        stripe
        style="width: 100%"
        empty-text="No records found"
        :row-key="getRecordKey"
      >
        <el-table-column
          v-for="field in config.fields"
          :key="field.prop"
          :prop="field.prop"
          :label="field.label"
          min-width="140"
          show-overflow-tooltip
        >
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

        <!-- ACTIONS -->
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
                  <el-icon>
                    <Edit />
                  </el-icon>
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
                  <el-icon>
                    <Delete />
                  </el-icon>
                </el-button>
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- PAGINATION -->
      <div class="management-pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[5, 10, 20, 50]"
          :total="filteredRecords.length"
          layout="total, sizes, prev, pager, next"
        />
      </div>
    </el-card>

    <!-- ADD / EDIT DIALOG -->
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
          <el-col
            v-for="field in (config.fields || []).filter(field => !field.autoGenerate)"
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

              <!-- DEFAULT INPUT -->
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
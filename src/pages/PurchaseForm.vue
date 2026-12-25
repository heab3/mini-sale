<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

import PurchaseItemTable from './PurchaseItemTable.vue'

// =========================
// DATE
// =========================
const today = () => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

// =========================
// PURCHASE FORM
// =========================
const formRef = ref()

const createInitialForm = () => ({
  _id: 'PUR0001',
  refNo: '02289',
  tranType: 'Cash_Purchase',
  tranDate: today(),
  vendorId: null,
  employeeId: null,
  discount: '',
  memo: ''
})

const form = ref(createInitialForm())

// =========================
// DISCOUNT MODE
// =========================
const discountMode = ref('percent')

// =========================
// SAMPLE DATA
// =========================
const vendors = ref([
  { id: 'V001', name: 'ABC Trading' },
  { id: 'V002', name: 'Cambodia Supplier' }
])

const employees = ref([
  { id: 'E001', name: 'John' },
  { id: 'E002', name: 'David' }
])

const products = ref([
  {
    id: 1,
    code: 'INV5217010002',
    name: 'EXPREZ CAN 330ML ORD',
    uom: '',
    cost: null
  },
  {
    id: 2,
    code: 'INV5213010107',
    name: 'CAMBODIA ENERGY DRINK CAN 250ML ORD',
    uom: '',
    cost: null
  },
  {
    id: 3,
    code: 'INV5211010306',
    name: 'DAZZ ZERO SUGAR CAN 250ML',
    uom: '',
    cost: null
  }
])

// =========================
// PURCHASE ITEMS
// =========================
const createEmptyRow = (id) => ({
  id,
  productId: null,
  memo: '',
  qty: 0,
  uom: '',
  cost: 0
})

const items = ref([
  createEmptyRow(1),
  createEmptyRow(2)
])

let nextId = 3

// =========================
// ADD ROW
// =========================
const addRow = () => {
  items.value.push(createEmptyRow(nextId++))
}

// =========================
// DELETE ROW
// =========================
const deleteRow = (rowId) => {
  if (items.value.length <= 1) {
    return
  }

  items.value = items.value.filter(
    row => row.id !== rowId
  )

  ElMessage.success('Item row deleted')
}

// =========================
// FORMAT MONEY
// =========================
const formatMoney = (value) => {
  return Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

// =========================
// SUBTOTAL
// =========================
const subtotal = computed(() => {
  return items.value.reduce((sum, row) => {
    return sum +
      Number(row.qty || 0) *
      Number(row.cost || 0)
  }, 0)
})

// =========================
// TOTAL QTY
// =========================
const totalQty = computed(() => {
  return items.value.reduce((sum, row) => {
    return sum + Number(row.qty || 0)
  }, 0)
})

// =========================
// DISCOUNT INPUT
// =========================
const discountInput = computed(() => {
  const value = Number(form.value.discount)

  if (!Number.isFinite(value) || value < 0) {
    return 0
  }

  return value
})

// =========================
// DISCOUNT CALCULATION
// =========================
const discountValue = computed(() => {
  if (discountMode.value === 'percent') {
    const percent = Math.min(discountInput.value, 100)

    return subtotal.value * percent / 100
  }

  return Math.min(
    discountInput.value,
    subtotal.value
  )
})

// =========================
// TOTAL
// =========================
const total = computed(() => {
  return Math.max(
    0,
    subtotal.value - discountValue.value
  )
})

// =========================
// VALIDATION
// =========================
const rules = {
  tranDate: [
    {
      required: true,
      message: 'Please select purchase date',
      trigger: 'change'
    }
  ],
  vendorId: [
    {
      required: true,
      message: 'Please select vendor',
      trigger: 'change'
    }
  ],
  employeeId: [
    {
      required: true,
      message: 'Please select employee',
      trigger: 'change'
    }
  ]
}

// =========================
// SAVE PURCHASE
// =========================
const savePurchase = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()

    const purchaseData = {
      _id: form.value._id,
      refNo: form.value.refNo,
      tranType: form.value.tranType,
      tranDate: form.value.tranDate,
      vendorId: form.value.vendorId,
      employeeId: form.value.employeeId,

      subTotal: subtotal.value,

      discountMode: discountMode.value,
      discountInput: discountInput.value,
      discount: discountValue.value,

      total: total.value,

      memo: form.value.memo,

      items: items.value.map(row => ({
        productId: row.productId,
        memo: row.memo,
        qty: Number(row.qty || 0),
        uom: row.uom,
        cost: Number(row.cost || 0),
        amount:
          Number(row.qty || 0) *
          Number(row.cost || 0)
      }))
    }

    console.log('PURCHASE DATA:', purchaseData)

    ElMessage.success('Purchase saved successfully!')
  } catch (error) {
    ElMessage.error('Please check required fields')
  }
}

// =========================
// CANCEL
// =========================
const cancelPurchase = () => {
  ElMessage.info('Purchase cancelled')
}

// =========================
// RESET FORM
// =========================
const resetPurchase = () => {
  form.value = createInitialForm()

  discountMode.value = 'percent'

  items.value = [
    createEmptyRow(1),
    createEmptyRow(2)
  ]

  nextId = 3

  formRef.value?.clearValidate()

  ElMessage.success('Form reset successfully')
}
</script>

<template>
  <div class="purchase-page">

    <!-- PURCHASE INFORMATION -->
    <el-form ref="formRef" :model="form" :rules="rules" label-position="left" label-width="105px">
      <el-row :gutter="20">
        

        <!-- LEFT INFORMATION -->
        <el-col :xs="24" :lg="12">
          <el-form-item label="Type">
            <el-radio-group v-model="form.tranType">
              <el-radio value="Cash_Purchase">
                Cash Purchase
              </el-radio>

              <el-radio value="Bill">
                Bill
              </el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item label="Ref No">
            <el-input v-model="form.refNo">
              <template #prepend>PO</template>
            </el-input>
          </el-form-item>

          <el-form-item label="Date" prop="tranDate" required>
            <el-date-picker v-model="form.tranDate" type="date" value-format="YYYY-MM-DD" format="DD/MM/YYYY"
              placeholder="Select Date" class="full-width" />
          </el-form-item>

          

          <el-form-item label="Vendor" prop="vendorId" required>
            <el-select v-model="form.vendorId" filterable clearable placeholder="Select Vendor" class="full-width">
              <el-option v-for="vendor in vendors" :key="vendor.id" :label="vendor.name" :value="vendor.id" />
            </el-select>
          </el-form-item>

        </el-col>

        <!-- RIGHT INFORMATION -->
        <el-col :xs="24" :lg="12">

          <el-form-item label="Employee" prop="employeeId" required>
            <el-select v-model="form.employeeId" placeholder="Select Employee" class="full-width" clearable>
              <el-option v-for="employee in employees" :key="employee.id" :label="employee.name" :value="employee.id" />
            </el-select>
          </el-form-item>

        </el-col>

      </el-row>
    </el-form>

    <!-- PURCHASE ITEM TABLE CHILD -->
    <PurchaseItemTable :items="items" :products="products" @add-row="addRow" @delete-row="deleteRow" />

    <!-- BOTTOM SECTION -->
    <el-row :gutter="20" class="bottom-section">

      <!-- MEMO -->
      <el-col :xs="24" :md="14">
        <el-input v-model="form.memo" type="textarea" :rows="4" placeholder="Memo" />
      </el-col>

      <!-- SUMMARY -->
      <el-col :xs="24" :md="10">

        <div class="summary-card">

          <!-- SUBTOTAL -->
          <div class="summary-row">
            <span>
              <i class="dot blue"></i>
              SubTotal
            </span>

            <strong>
              {{ formatMoney(subtotal) }}
            </strong>
          </div>

          <!-- DISCOUNT -->
          <div class="summary-row">

            <span>Discount</span>

            <div class="discount-control">

              <!-- DISCOUNT TYPE -->
              <div class="discount-type">

                <button type="button" :class="{
                  active: discountMode === 'percent'
                }" @click="discountMode = 'percent'">
                  %
                </button>

                <button type="button" :class="{
                  active: discountMode === 'amount'
                }" @click="discountMode = 'amount'">
                  $
                </button>

              </div>

              <!-- USER INPUT -->
              <el-input v-model="form.discount" type="number" min="0" :max="discountMode === 'percent' ? 100 : subtotal"
                placeholder="0" class="discount-input" />

            </div>

          </div>

          <!-- TOTAL -->
          <div class="summary-row total-row">
            <span>Total</span>

            <strong>
              {{ formatMoney(total) }}
            </strong>
          </div>

        </div>

      </el-col>

    </el-row>

    <!-- FOOTER BUTTONS -->
    <div class="footer-actions">

      <el-button type="primary" @click="savePurchase">
        Save & Close
      </el-button>

      <el-button @click="resetPurchase">
        Reset
      </el-button>

      <el-button @click="cancelPurchase">
        Cancel
      </el-button>

    </div>

  </div>
</template>

<style scoped>

</style>

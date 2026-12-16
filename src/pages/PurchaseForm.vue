
<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Plus,
  Delete,
  Calendar,
  User,
  Wallet,
  Setting,
  Document
} from '@element-plus/icons-vue'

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
  expectedDate: today(),
  categoryId: null,
  vendorId: null,
  employeeId: null,
  depositAmount: 0,
  cashAccountId: null,
  discount: 0,
  tax: 0,
  memo: '',
  status: 'Open',
  branchId: 'BR001'
})

const form = ref(createInitialForm())

// =========================
// SAMPLE DATA
// =========================
const vendors = ref([
  {
    id: 'V001',
    name: 'ABC Trading',
    phone: '012 345 678',
    address: 'Phnom Penh',
    creditLimit: 5000,
    depositBalance: 1000
  },
  {
    id: 'V002',
    name: 'Cambodia Supplier',
    phone: '098 888 999',
    address: 'Kandal',
    creditLimit: 3000,
    depositBalance: 500
  }
])

const employees = ref([
  { id: 'E001', name: 'John' },
  { id: 'E002', name: 'David' }
])

const categories = ref([
  { id: 'C001', name: 'General Purchase' },
  { id: 'C002', name: 'Stock Purchase' },
  { id: 'C003', name: 'Office Supply' }
])

const cashAccounts = ref([
  { id: 'CA001', name: 'Cash' },
  { id: 'CA002', name: 'ABA Bank' },
  { id: 'CA003', name: 'ACLEDA Bank' }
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
// ACTIVE ROW FOCUS
// =========================
const focusedRowId = ref(null)

const handleRowFocusIn = (rowId) => {
  focusedRowId.value = rowId
}

const handleRowFocusOut = (event, rowId) => {
  // កុំ Clear នៅពេលប្តូររវាង Input ក្នុង Row ដូចគ្នា
  if (
    event.relatedTarget &&
    event.currentTarget.contains(event.relatedTarget)
  ) {
    return
  }

  if (focusedRowId.value === rowId) {
    focusedRowId.value = null
  }
}

// =========================
// SELECTED VENDOR
// =========================
const selectedVendor = computed(() => {
  return vendors.value.find(
    vendor => vendor.id === form.value.vendorId
  )
})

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
// ITEM CALCULATIONS
// =========================
const subtotal = computed(() => {
  return items.value.reduce((sum, row) => {
    return sum + Number(row.qty || 0) * Number(row.cost || 0)
  }, 0)
})

const totalQty = computed(() => {
  return items.value.reduce((sum, row) => {
    return sum + Number(row.qty || 0)
  }, 0)
})

const totalDiscount = computed(() => {
  return Number(form.value.discount || 0)
})

const totalTax = computed(() => {
  return Number(form.value.tax || 0)
})

const total = computed(() => {
  return Math.max(
    0,
    subtotal.value - totalDiscount.value + totalTax.value
  )
})

const remainingAmount = computed(() => {
  return Math.max(
    0,
    total.value - Number(form.value.depositAmount || 0)
  )
})

// =========================
// SELECT PRODUCT
// =========================
const selectProduct = (row) => {
  const product = products.value.find(
    p => p.id === row.productId
  )

  if (product) {
    row.uom = product.uom
    row.cost = product.cost
  } else {
    row.uom = ''
    row.cost = 0
  }
}

// =========================
// ADD ROW
// =========================
const addRow = () => {
  items.value.push(createEmptyRow(nextId++))
}

// =========================
// DELETE ROW
// =========================
const deleteRow = (id) => {
  if (items.value.length <= 1) {
    ElMessage.warning('At least one item is required')
    return
  }

  items.value = items.value.filter(row => row.id !== id)

  if (focusedRowId.value === id) {
    focusedRowId.value = null
  }
}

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

    const status = form.value.status
    const savedDate = today()

    const purchaseData = {
      _id: form.value._id,
      refNo: form.value.refNo,
      tranType: form.value.tranType,
      tranDate: form.value.tranDate,
      vendorId: form.value.vendorId,
      employeeId: form.value.employeeId,

      subTotal: subtotal.value,
      discount: totalDiscount.value,
      tax: totalTax.value,
      total: total.value,

      status,
      statusDate: {
        open: status === 'Open' ? savedDate : null,
        partial: status === 'Partial' ? savedDate : null,
        closed: status === 'Closed' ? savedDate : null
      },

      totalPaid: Number(form.value.depositAmount || 0),
      branchId: form.value.branchId,

      expectedDate: form.value.expectedDate,
      categoryId: form.value.categoryId,
      cashAccountId: form.value.cashAccountId,
      memo: form.value.memo,

      items: items.value.map(row => ({
        productId: row.productId,
        memo: row.memo,
        qty: Number(row.qty || 0),
        uom: row.uom,
        cost: Number(row.cost || 0),
        amount: Number(row.qty || 0) * Number(row.cost || 0)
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

  items.value = [
    createEmptyRow(1),
    createEmptyRow(2)
  ]

  nextId = 3
  focusedRowId.value = null

  formRef.value?.clearValidate()

  ElMessage.success('Form reset successfully')
}
</script>

<template>
  <div class="purchase-page">

    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-position="left"
      label-width="105px"
    >
      <el-row :gutter="20">

        <!-- LEFT INFORMATION -->
        <el-col :xs="24" :lg="12">

          <el-form-item label="Ref No">
            <el-input v-model="form.refNo">
              <template #prepend>PO</template>
            </el-input>
          </el-form-item>

          <el-form-item label="Date" prop="tranDate" required>
            <el-date-picker
              v-model="form.tranDate"
              type="date"
              value-format="YYYY-MM-DD"
              format="DD/MM/YYYY"
              placeholder="Select Date"
              class="full-width"
            />
          </el-form-item>

          <el-form-item label="Type">
            <el-radio-group v-model="form.tranType">
              <el-radio value="Cash_Purchase">Cash Purchase</el-radio>
              <el-radio value="Bill">Bill</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item label="PO Category">
            <el-select
              v-model="form.categoryId"
              placeholder="Select Category"
              clearable
              class="full-width"
            >
              <el-option
                v-for="category in categories"
                :key="category.id"
                :label="category.name"
                :value="category.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="Vendor" prop="vendorId" required>
            <el-select
              v-model="form.vendorId"
              filterable
              clearable
              placeholder="Select Vendor"
              class="full-width"
            >
              <el-option
                v-for="vendor in vendors"
                :key="vendor.id"
                :label="vendor.name"
                :value="vendor.id"
              />
            </el-select>
          </el-form-item>

          <!-- CONTACT AND FINANCIAL -->
          <el-row :gutter="10" class="info-cards">

            <el-col :span="12">
              <el-card shadow="never" class="info-card">
                <template #header>
                  <span>
                    <el-icon><User /></el-icon>
                    Contact
                  </span>
                </template>

                <div class="info-line">
                  <el-icon><User /></el-icon>
                  <span>{{ selectedVendor?.name || '-' }}</span>
                </div>

                <div class="info-line">
                  <el-icon><Document /></el-icon>
                  <span>{{ selectedVendor?.address || '-' }}</span>
                </div>

                <div class="info-line">
                  <el-icon><Calendar /></el-icon>
                  <span>{{ selectedVendor?.phone || '-' }}</span>
                </div>
              </el-card>
            </el-col>

            <el-col :span="12">
              <el-card shadow="never" class="info-card">
                <template #header>
                  <span>
                    <el-icon><Wallet /></el-icon>
                    Financial
                  </span>
                </template>

                <div class="info-line">
                  Credit Limit
                  <strong>{{ formatMoney(selectedVendor?.creditLimit) }}</strong>
                </div>

                <div class="info-line">
                  Deposit Bal
                  <strong>{{ formatMoney(selectedVendor?.depositBalance) }}</strong>
                </div>

                <div class="info-line">
                  Total Amount
                  <strong class="blue-text">{{ formatMoney(total) }}</strong>
                </div>
              </el-card>
            </el-col>

          </el-row>
        </el-col>

        <!-- RIGHT INFORMATION -->
        <el-col :xs="24" :lg="12">

          <el-tabs class="purchase-tabs">

            <el-tab-pane label="☰ Other">

              <el-form-item label="Expect Date">
                <el-date-picker
                  v-model="form.expectedDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  format="DD/MM/YYYY"
                  class="full-width"
                />
              </el-form-item>

              <el-form-item label="Employee" prop="employeeId" required>
                <el-select
                  v-model="form.employeeId"
                  placeholder="Select Employee"
                  class="full-width"
                  clearable
                >
                  <el-option
                    v-for="employee in employees"
                    :key="employee.id"
                    :label="employee.name"
                    :value="employee.id"
                  />
                </el-select>
              </el-form-item>

              <el-form-item label="Deposit Amount">
                <el-input-number
                  v-model="form.depositAmount"
                  :min="0"
                  :precision="2"
                  :controls="false"
                  class="full-width"
                />
              </el-form-item>

              <el-form-item label="Cash Account">
                <el-select
                  v-model="form.cashAccountId"
                  placeholder="Select Cash Account"
                  clearable
                  class="full-width"
                >
                  <el-option
                    v-for="account in cashAccounts"
                    :key="account.id"
                    :label="account.name"
                    :value="account.id"
                  />
                </el-select>
              </el-form-item>

            </el-tab-pane>

            <el-tab-pane label="⚙ Setting">

              <el-form-item label="Status">
                <el-select v-model="form.status" class="full-width">
                  <el-option label="Open" value="Open" />
                  <el-option label="Partial" value="Partial" />
                  <el-option label="Closed" value="Closed" />
                </el-select>
              </el-form-item>

              <el-form-item label="Branch ID">
                <el-input v-model="form.branchId" />
              </el-form-item>

              <el-form-item label="Discount">
                <el-input-number
                  v-model="form.discount"
                  :min="0"
                  :precision="2"
                  :controls="false"
                  class="full-width"
                />
              </el-form-item>

              <el-form-item label="Tax">
                <el-input-number
                  v-model="form.tax"
                  :min="0"
                  :precision="2"
                  :controls="false"
                  class="full-width"
                />
              </el-form-item>

            </el-tab-pane>
          </el-tabs>
        </el-col>

      </el-row>
    </el-form>

    <!-- PURCHASE ITEM TABLE -->
    <div class="item-section">

      <div class="item-title">
        <span>ITEM: KHR</span>
      </div>

      <div class="table-wrapper">
        <table class="purchase-table">

          <thead>
            <tr>
              <th class="no-col">NO</th>
              <th class="item-col">ITEM</th>
              <th class="memo-col">MEMO</th>
              <th class="qty-col">QTY</th>
              <th class="uom-col">UOM</th>
              <th class="cost-col">COST</th>
              <th class="amount-col">AMOUNT</th>
              <th class="action-col">
                <el-icon><Setting /></el-icon>
              </th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="(row, index) in items"
              :key="row.id"
              :class="{
                'active-row': focusedRowId === row.id
              }"
              @focusin="handleRowFocusIn(row.id)"
              @focusout="handleRowFocusOut($event, row.id)"
            >
              <!-- NO -->
              <td>
                <span class="row-number">{{ index + 1 }}</span>
              </td>

              <!-- ITEM -->
              <td>
                <el-select
                  v-model="row.productId"
                  filterable
                  clearable
                  placeholder="Select Item"
                  class="full-width"
                  @change="selectProduct(row)"
                >
                  <el-option
                    v-for="product in products"
                    :key="product.id"
                    :label="product.code + ' - ' + product.name"
                    :value="product.id"
                  />
                </el-select>
              </td>

              <!-- MEMO -->
              <td class="memo-cell">
                <el-input
                  v-model="row.memo"
                  type="textarea"
                  :rows="2"
                  resize="none"

                  class="memo-textarea"
                />
              </td>

              <!-- QTY -->
              <td>
                <el-input-number
                  v-model="row.qty"
                  :min="0"
                  :controls="false"
                  class="full-width"
                />
              </td>

              <!-- UOM -->
              <td>
                <el-input v-model="row.uom" />
              </td>

              <!-- COST -->
              <td>
                <el-input-number
                  v-model="row.cost"
                  :min="0"
                  :precision="2"
                  :controls="false"
                  class="full-width"
                />
              </td>

              <!-- AMOUNT -->
              <td class="amount-cell">
                {{ formatMoney(row.qty * row.cost) }}
              </td>

              <!-- DELETE -->
              <td>
                <el-button
                  class="delete-btn"
                  circle
                  text
                  type="danger"
                  :disabled="items.length === 1"
                  @click="deleteRow(row.id)"
                >
                  <el-icon><Delete /></el-icon>
                </el-button>
              </td>
            </tr>
          </tbody>

        </table>
      </div>

      <!-- ADD ROW -->
      <div class="table-actions">
        <el-button type="primary" size="small" @click="addRow">
          <el-icon><Plus /></el-icon>
          New
        </el-button>

        <el-tag type="danger">
          Total Qty: {{ totalQty }}
        </el-tag>
      </div>

    </div>

    <!-- BOTTOM SECTION -->
    <el-row :gutter="20" class="bottom-section">

      <el-col :xs="24" :md="14">
        <el-input
          v-model="form.memo"
          type="textarea"
          :rows="4"
          placeholder="Memo"
        />
      </el-col>

      <!-- SUMMARY -->
      <el-col :xs="24" :md="10">
        <div class="summary-card">

          <div class="summary-row">
            <span><i class="dot blue"></i>SubTotal</span>
            <strong>{{ formatMoney(subtotal) }}</strong>
          </div>

          <div class="summary-row">
            <span><i class="dot orange"></i>Total Discount</span>
            <strong>{{ formatMoney(totalDiscount) }}</strong>
          </div>

          <div class="summary-row">
            <span><i class="dot green"></i>Total Tax</span>
            <strong>{{ formatMoney(totalTax) }}</strong>
          </div>

          <div class="summary-row total-row">
            <span>Total</span>
            <strong>{{ formatMoney(total) }}</strong>
          </div>

          <div class="summary-row">
            <span>Deposit / Paid</span>
            <strong>{{ formatMoney(form.depositAmount) }}</strong>
          </div>

          <div class="summary-row remaining-row">
            <span>Remaining</span>
            <strong>{{ formatMoney(remainingAmount) }}</strong>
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
  /* =========================
   PAGE
========================= */
.purchase-page {
  min-height: 100vh;
  padding: 20px;
  background: #fff;
  color: #333;
  font-family: Arial, sans-serif;
  box-sizing: border-box;
}

.full-width {
  width: 100%;
}

/* =========================
   FORM
========================= */
.purchase-page :deep(.el-form-item) {
  margin-bottom: 14px;
}

.purchase-page :deep(.el-form-item__label) {
  color: #666;
  font-size: 12px;
}

.purchase-page :deep(.el-input__wrapper),
.purchase-page :deep(.el-select__wrapper) {
  min-height: 35px;
  box-shadow: 0 0 0 1px #e5e7eb inset;
}

.purchase-page :deep(.el-input__wrapper:hover),
.purchase-page :deep(.el-select__wrapper:hover) {
  box-shadow: 0 0 0 1px #409eff inset;
}

.purchase-page :deep(.el-input-number) {
  width: 100%;
}

/* =========================
   INFO CARDS
========================= */
.info-cards {
  margin-top: 8px;
}

.info-card {
  height: 125px;
  border-radius: 7px;
}

.info-card :deep(.el-card__header) {
  padding: 9px 12px;
  font-size: 12px;
  font-weight: 600;
}

.info-card :deep(.el-card__body) {
  padding: 9px 12px;
}

.info-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 5px;
  margin-bottom: 9px;
  font-size: 11px;
  color: #777;
}

.info-line strong {
  color: #ef4444;
  font-weight: 600;
}

.blue-text {
  color: #409eff !important;
}

/* =========================
   TABS
========================= */
.purchase-tabs {
  margin-top: -8px;
}

.purchase-tabs :deep(.el-tabs__item) {
  font-size: 12px;
}

.purchase-tabs :deep(.el-tabs__content) {
  padding-top: 8px;
}

/* =========================
   ITEM SECTION
========================= */
.item-section {
  margin-top: 20px;
}

.item-title {
  padding: 0 0 9px;
  color: #409eff;
  font-size: 12px;
  font-weight: 600;
  border-bottom: 2px solid #409eff;
  width: fit-content;
}

.table-wrapper {
  width: 100%;
  overflow-x: auto;
}

/* =========================
   TABLE
========================= */
.purchase-table {
  width: 100%;
  min-width: 950px;
  table-layout: fixed;
  border-collapse: collapse;
  font-size: 12px;
}

.purchase-table th {
  height: 37px;
  padding: 5px;
  background: #f6f7f9;
  color: #444;
  text-align: center;
  border-bottom: 1px solid #ddd;
}

.purchase-table td {
  padding: 6px;
  height: 43px;
  text-align: center;
  border-bottom: 1px solid #eee;
}

/* COLUMN WIDTH */
.no-col {
  width: 55px;
}

.item-col {
  width: 30%;
}

.memo-col {
  width: 19%;
}

.qty-col {
  width: 9%;
}

.uom-col {
  width: 10%;
}

.cost-col {
  width: 12%;
}

.amount-col {
  width: 12%;
}

.action-col {
  width: 55px;
}

/* =========================
   TABLE INPUT
========================= */
.purchase-table :deep(.el-input__wrapper),
.purchase-table :deep(.el-select__wrapper) {
  min-height: 32px;
  background: transparent;
  box-shadow: none;
}

.purchase-table :deep(.el-input__wrapper.is-focus),
.purchase-table :deep(.el-select__wrapper.is-focused) {
  box-shadow: 0 0 0 1px #409eff inset !important;
  background: #fff;
}

.purchase-table :deep(.el-input__inner) {
  text-align: center;
}

.purchase-table :deep(.el-input-number) {
  width: 100%;
}

/* =========================
   MEMO TEXTAREA
========================= */
.purchase-table .memo-cell {
  padding: 5px;
  vertical-align: middle;
}

.purchase-table :deep(.memo-textarea) {
  width: 100%;
}

.purchase-table :deep(.memo-textarea .el-textarea__inner) {
  display: block;
  width: 100%;
  min-height: 45px;
  padding: 7px 9px;
  font-size: 12px;
  font-family: Arial, sans-serif;
  text-align: left;
  resize: none;
  border: 1px solid transparent !important;
  border-radius: 4px;
  background: transparent !important;
  outline: none;
  box-shadow: none !important;
  line-height: 1.5;
  transition: border-color 0.2s, background 0.2s;
}

.purchase-table :deep(.memo-textarea .el-textarea__inner:focus) {
  border: 1px solid #409eff !important;
  background: #fff !important;
  outline: none !important;
  box-shadow: none !important;
}

/* =========================
   ACTIVE ROW HIGHLIGHT
========================= */
.purchase-table tbody tr {
  transition: background 0.2s ease;
}

/* Highlight entire active row */
.purchase-table tbody tr.active-row > td {
  background: #eaf4ff !important;
  border-top: 1px solid #409eff !important;
  border-bottom: 1px solid #409eff !important;
}

/* Left border */
.purchase-table tbody tr.active-row > td:first-child {
  border-left: 2px solid #409eff !important;
}

/* Right border */
.purchase-table tbody tr.active-row > td:last-child {
  border-right: 2px solid #409eff !important;
}

/* Input background in active row */
.purchase-table tbody tr.active-row
:deep(.el-input__wrapper),
.purchase-table tbody tr.active-row
:deep(.el-select__wrapper) {
  background: #fff !important;
  box-shadow: 0 0 0 1px #409eff inset !important;
}

/* Memo textarea in active row */
.purchase-table tbody tr.active-row
:deep(.memo-textarea .el-textarea__inner) {
  background: #fff !important;
  border: 1px solid #409eff !important;
}

/* Normal row hover */
.purchase-table tbody tr:not(.active-row):hover > td {
  background: #f5faff;
}

/* =========================
   ROW NUMBER
========================= */
.row-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 23px;
  height: 23px;
  border-radius: 5px;
  color: #409eff;
  background: #eaf4fc;
  font-size: 11px;
}

.amount-cell {
  font-weight: 600;
  color: #333;
}

.delete-btn {
  color: #ef4444;
}

/* =========================
   TABLE ACTIONS
========================= */
.table-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
}

/* =========================
   BOTTOM
========================= */
.bottom-section {
  margin-top: 8px;
  align-items: flex-start;
}

.bottom-section :deep(.el-textarea__inner) {
  border-color: #e5e7eb;
  font-size: 12px;
  padding: 10px;
}

/* =========================
   SUMMARY
========================= */
.summary-card {
  border: 1px solid #eee;
  border-radius: 9px;
  overflow: hidden;
}

.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 11px 13px;
  border-bottom: 1px solid #eee;
  font-size: 12px;
  color: #555;
}

.summary-row strong {
  color: #333;
  font-weight: 600;
}

.total-row {
  font-weight: 700;
}

.total-row strong {
  color: #409eff;
  font-size: 15px;
}

.remaining-row {
  background: #f8fafc;
  color: #409eff;
}

.dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  margin-right: 6px;
  border-radius: 50%;
}

.blue {
  background: #409eff;
}

.orange {
  background: #e6a23c;
}

.green {
  background: #67c23a;
}

/* =========================
   FOOTER
========================= */
.footer-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 18px;
  padding-top: 12px;
  border-top: 1px solid #eee;
}

.footer-actions .el-button {
  min-width: 85px;
}

/* =========================
   RESPONSIVE
========================= */
@media (max-width: 768px) {
  .purchase-page {
    padding: 10px;
  }

  .info-cards {
    margin-bottom: 15px;
  }

  .footer-actions {
    flex-wrap: wrap;
  }
}

</style>

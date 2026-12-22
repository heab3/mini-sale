<script setup>
import { computed, ref } from 'vue'
import { Plus, Delete } from '@element-plus/icons-vue'

const props = defineProps({
  items: {
    type: Array,
    required: true
  },
  products: {
    type: Array,
    required: true
  }
})

const emit = defineEmits([
  'add-row',
  'delete-row'
])

// Active row focus
const focusedRowId = ref(null)

const totalQty = computed(() => {
  return props.items.reduce((sum, row) => {
    return sum + Number(row.qty || 0)
  }, 0)
})

const formatMoney = (value) => {
  return Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

// Select product
const selectProduct = (row) => {
  const product = props.products.find(
    p => p.id === row.productId
  )

  if (product) {
    row.uom = product.uom || ''
    row.cost = Number(product.cost || 0)
  } else {
    row.uom = ''
    row.cost = 0
  }
}

// Focus
const handleRowFocusIn = (rowId) => {
  focusedRowId.value = rowId
}

const handleRowFocusOut = (event, rowId) => {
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

// Add row
const addRow = () => {
  emit('add-row')
}

// Delete row
const deleteRow = (rowId) => {
  if (props.items.length <= 1) return

  emit('delete-row', rowId)

  if (focusedRowId.value === rowId) {
    focusedRowId.value = null
  }
}
</script>

<template>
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
            <th class="action-col">ACTION</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in items" :key="row.id" :class="{
            'active-row': focusedRowId === row.id
          }" @focusin="handleRowFocusIn(row.id)" @focusout="handleRowFocusOut($event, row.id)">


            <td>
              <span class="row-number">
                {{ index + 1 }}
              </span>
            </td>

            <!-- ITEM -->
            <td>
              <el-select v-model="row.productId" filterable clearable placeholder="Select Item" class="full-width"
                @change="selectProduct(row)">
                <el-option v-for="product in products" :key="product.id" :label="product.code + ' - ' + product.name"
                  :value="product.id" />
              </el-select>
            </td>

            <!-- MEMO -->
            <td class="memo-cell">
              <el-input v-model="row.memo" type="textarea" :rows="2" resize="none" class="memo-textarea" />
            </td>

            <!-- QTY -->
            <td>
              <el-input-number v-model="row.qty" :min="0" :controls="false" class="full-width" />
            </td>

            <!-- UOM -->
            <td>
              <el-input v-model="row.uom" />
            </td>

            <!-- COST -->
            <td>
              <el-input-number v-model="row.cost" :min="0" :precision="2" :controls="false" class="full-width" />
            </td>

            <!-- AMOUNT -->
            <td class="amount-cell">
              {{
                formatMoney(
                  Number(row.qty || 0) *
                  Number(row.cost || 0)
                )
              }}
            </td>

            <!-- DELETE -->
            <td class="action-cell">
              <el-button v-if="items.length > 1" type="danger" size="small" circle plain @mousedown.prevent
                @click="deleteRow(row.id)">
                <el-icon>
                  <Delete />
                </el-icon>
              </el-button>
            </td>

          </tr>
        </tbody>

      </table>
    </div>

    <!-- TABLE ACTIONS -->
    <div class="table-actions">

      <el-button type="primary" size="small" @click="addRow">
        <el-icon>
          <Plus />
        </el-icon>
        New
      </el-button>

      <el-tag type="danger">
        Total Qty: {{ totalQty }}
      </el-tag>

    </div>

  </div>
</template>

<style scoped>
.full-width {
  width: 100%;
}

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

.purchase-table {
  width: 100%;
  min-width: 940px;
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

/* Column widths */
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
  width: 65px;
}

.action-cell {
  text-align: center;
  vertical-align: middle;
}

.action-cell :deep(.el-button) {
  width: 28px;
  height: 28px;
  padding: 5px;
  margin: 0;
}

/* Table inputs */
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

/* Memo */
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

/* Active row */
.purchase-table tbody tr {
  transition: background 0.2s ease;
}

.purchase-table tbody tr.active-row>td {
  background: #eaf4ff !important;
  border-top: 1px solid #409eff !important;
  border-bottom: 1px solid #409eff !important;
}

.purchase-table tbody tr.active-row>td:first-child {
  border-left: 2px solid #409eff !important;
}

.purchase-table tbody tr.active-row>td:last-child {
  border-right: 2px solid #409eff !important;
}

.purchase-table tbody tr.active-row:deep(.el-input__wrapper),
.purchase-table tbody tr.active-row:deep(.el-select__wrapper) {
  background: #fff !important;
  box-shadow: 0 0 0 1px #409eff inset !important;
}

.purchase-table tbody tr.active-row:deep(.memo-textarea .el-textarea__inner) {
  background: #fff !important;
  border: 1px solid #409eff !important;
}

.purchase-table tbody tr:not(.active-row):hover>td {
  background: #f5faff;
}

/* Row number */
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

/* Actions */
.table-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
}

/* HIDE ALL TABLE BORDERS */
.purchase-table {
  border: none !important;
  border-collapse: collapse;
}

.purchase-table th,
.purchase-table td {
  border: none !important;
}

/* HIDE ACTIVE ROW BORDERS */
.purchase-table tbody tr.active-row>td {
  border: none !important;
}

/* HIDE INPUT BORDERS */
.purchase-table :deep(.el-input__wrapper),
.purchase-table :deep(.el-select__wrapper) {
  box-shadow: none !important;
  border: none !important;
}

/* HIDE MEMO BORDER */
.purchase-table :deep(.memo-textarea .el-textarea__inner) {
  border: none !important;
  box-shadow: none !important;
}

/* HIDE INPUT BORDER WHEN FOCUSED */
.purchase-table :deep(.el-input__wrapper.is-focus),
.purchase-table :deep(.el-select__wrapper.is-focused),
.purchase-table :deep(.memo-textarea .el-textarea__inner:focus) {
  border: none !important;
  box-shadow: none !important;
  outline: none !important;
}
</style>

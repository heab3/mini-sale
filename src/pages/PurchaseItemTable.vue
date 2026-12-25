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

<!-- <style scoped>

</style> -->


<script setup>
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Search,
  CirclePlus,
  Bell,
  Operation,
  Histogram,
  QuestionFilled,
  ChatDotRound,
  Picture
} from '@element-plus/icons-vue'

import {
  store,
  generateModuleId,
  generateBranchId
} from '../data/store'

// =====================================
// DYNAMIC PHOTO RESOLVER
// =====================================
function makeThumb(bg, accent, label) {
  const safeLabel = String(label || 'ITEM').slice(0, 14)

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
    <rect width="120" height="120" rx="10" fill="${bg}"/>
    <circle cx="60" cy="54" r="26" fill="${accent}" opacity="0.22"/>
    <rect x="34" y="34" width="52" height="40" rx="8" fill="${accent}" opacity="0.85"/>
    <text x="60" y="98" text-anchor="middle" font-family="sans-serif" font-size="10.5" font-weight="600" fill="#475569">${safeLabel}</text>
  </svg>`

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

const CATEGORY_THEMES = {
  'កាហ្វេ': { bg: '#fffbeb', accent: '#92400e', tag: 'COFFEE' },
  'ផ្លែឈើ': { bg: '#fef2f2', accent: '#dc2626', tag: 'FRUIT' },
  'ភេសជ្ជៈ': { bg: '#eff6ff', accent: '#2563eb', tag: 'DRINK' },
  'បន្លែ': { bg: '#f0fdf4', accent: '#16a34a', tag: 'VEGGIE' },
  'គ្រឿងទេស': { bg: '#fff7ed', accent: '#ea580c', tag: 'SPICE' },
  Other: { bg: '#f8fafc', accent: '#475569', tag: 'ITEM' }
}

function getFallbackPhoto(item) {
  const theme = CATEGORY_THEMES[item?.category] || CATEGORY_THEMES.Other
  return makeThumb(theme.bg, theme.accent, item?.code || theme.tag)
}

function resolveProductPhoto(item) {
  const raw =
    item?.image ||
    item?.photo ||
    item?.thumbnail ||
    item?.img ||
    ''

  if (typeof raw === 'string' && raw.trim()) {
    const trimmed = raw.trim()

    if (
      trimmed.startsWith('http://') ||
      trimmed.startsWith('https://') ||
      trimmed.startsWith('data:') ||
      trimmed.startsWith('blob:') ||
      trimmed.startsWith('/')
    ) {
      return trimmed
    }

    return `/${trimmed}`
  }

  return getFallbackPhoto(item)
}

function onPhotoError(event, item) {
  const fallback = getFallbackPhoto(item)

  if (event?.target && event.target.src !== fallback) {
    event.target.src = fallback
  }
}

// =====================================
// DEFAULT PRODUCTS
// =====================================
const DEFAULT_POS_PRODUCTS = [
  { code: 'SVD438', name: 'Utilities Internet and other office share cost', price: 380000, category: 'Other', image: '' },
  { code: 'SVD437', name: 'Office rental fee', price: 200000, category: 'Other', image: '' },
  { code: 'INVH037', name: 'កាហ្វេដូង', price: 1500, category: 'កាហ្វេ', image: '' },
  { code: 'INVH036', name: 'កាហ្វេទឹកដោះគោ', price: 6000, category: 'កាហ្វេ', image: '' },
  { code: 'INVH035', name: 'កន្ត្រកកាដូរធំ', price: 200000, category: 'ផ្លែឈើ', image: '' },
  { code: 'INVH034', name: 'កន្ត្រកកាដូរតូច', price: 117600, category: 'ផ្លែឈើ', image: '' },
  { code: 'INVH033', name: 'កន្ត្រកកាដូរតូច', price: 118600, category: 'ផ្លែឈើ', image: '' },
  { code: 'INVH032', name: 'ផ្លែស្រកានាគក្រហម', price: 800, category: 'ផ្លែឈើ', image: '' },
  { code: 'INVH031', name: 'ទឹកបរិសុទ្ធ', price: 600, category: 'ភេសជ្ជៈ', image: '' },
  { code: 'INVH030', name: 'កន្ត្រកផ្លែឈើ', price: 22000, category: 'ផ្លែឈើ', image: '' },
  { code: 'INVH029', name: 'តែទឹកដោះគោ', price: 15000, category: 'ភេសជ្ជៈ', image: '' },
  { code: 'INVH028', name: 'ភេសជ្ជៈកំប៉ុង', price: 18000, category: 'ភេសជ្ជៈ', image: '' }
]

// =====================================
// CUSTOM DYNAMIC PHOTOS
// =====================================
const customPhotos = reactive({})

// =====================================
// CURRENT DATE
// =====================================
function getCurrentDate() {
  const today = new Date()
  const day = String(today.getDate()).padStart(2, '0')
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const year = today.getFullYear()

  return `${day}/${month}/${year}`
}

// =====================================
// POS FORM
// =====================================
const posForm = reactive({
  date: getCurrentDate(),
  customer: '001',
  employee: '015',
  warehouse: 'green',
  saleCategory: 'General',
  cashAccount: '11000',
  refPrefix: 'CS',
  refNumber: '15997'
})

const posCategories = [
  'Other',
  'កាហ្វេ',
  'គ្រាប់ធញ្ញជាតិ',
  'គ្រឿងទេស',
  'បន្លែ',
  'ប្រេង',
  'នំ',
  'ផ្លែឈើ',
  'ភេសជ្ជៈ'
]

const posSelectedCategory = ref('Other')
const posSearchQuery = ref('')
const posDiscountType = ref('percent')
const posDiscountInput = ref(0)
const posTaxRate = ref(0)

// =====================================
// PHOTO DIALOG
// =====================================
const photoDialogVisible = ref(false)
const photoTargetProduct = ref(null)
const photoUrlInput = ref('')

// =====================================
// PRODUCTS FROM STORE
// =====================================
const posProducts = computed(() => {
  const rawList = store.products || store.items || null

  const baseList = Array.isArray(rawList) && rawList.length > 0
    ? rawList.map((item, idx) => ({
        code: String(item.code || item._id || item.id || `ITEM${idx + 1}`),
        name: item.name || item.title || item.label || 'Unnamed Item',
        price: Number(item.price ?? item.unitPrice ?? item.salePrice ?? 0),
        category: item.category || item.categoryName || 'Other',
        rawImage: item.image || item.photo || item.thumbnail || item.img || ''
      }))
    : DEFAULT_POS_PRODUCTS.map(item => ({
        ...item,
        rawImage: item.image || ''
      }))

  return baseList.map(item => {
    const merged = {
      ...item,
      image: customPhotos[item.code] || item.rawImage || ''
    }

    return {
      ...merged,
      photoSrc: resolveProductPhoto(merged)
    }
  })
})

// =====================================
// FILTER PRODUCTS
// =====================================
const filteredPosProducts = computed(() => {
  const q = posSearchQuery.value.trim().toLowerCase()

  return posProducts.value.filter(item => {
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.code.toLowerCase().includes(q)

    const matchesCategory =
      posSelectedCategory.value === 'Other' ||
      item.category === posSelectedCategory.value

    return matchesSearch && matchesCategory
  })
})

// =====================================
// CART
// =====================================
const posCart = ref([
  {
    ...DEFAULT_POS_PRODUCTS[3],
    qty: 1,
    discount: 0,
    originalPrice: DEFAULT_POS_PRODUCTS[3].price
  },
  {
    ...DEFAULT_POS_PRODUCTS[7],
    qty: 1,
    discount: 0,
    originalPrice: DEFAULT_POS_PRODUCTS[7].price
  },
  {
    ...DEFAULT_POS_PRODUCTS[2],
    qty: 1,
    discount: 0,
    originalPrice: DEFAULT_POS_PRODUCTS[2].price
  }
])

function formatRiel(value) {
  return `${Number(value || 0).toLocaleString('en-US')} ៛`
}

// =====================================
// ADD PRODUCT TO CART
// SAME PRODUCT + SAME PRICE = INCREASE QTY
// =====================================
function addPosProduct(product) {
  const productCode = String(product.code)
  const currentPrice = Number(product.price ?? 0)

  // Find same product AND same price in Cart
  const existing = posCart.value.find(item =>
    String(item.code) === productCode &&
    Number(item.price) === currentPrice
  )

  if (existing) {
    // Same product + same price: increase quantity
    existing.qty = Number(existing.qty || 0) + 1

    ElMessage.success(
      `${product.name} Qty: ${existing.qty}`
    )
  } else {
    // Different product or different price: create new row
    posCart.value.push({
      code: product.code,
      name: product.name,
      price: currentPrice,
      originalPrice: currentPrice,
      category: product.category,
      image: product.image || product.rawImage || '',
      qty: 1,
      discount: 0
    })

    ElMessage.success(`${product.name} added`)
  }
}

// =====================================
// PHOTO EDITOR
// =====================================
function openPhotoEditor(product, event) {
  event?.stopPropagation()

  photoTargetProduct.value = product
  photoUrlInput.value =
    customPhotos[product.code] || product.rawImage || ''

  photoDialogVisible.value = true
}

function applyPhotoUrl() {
  if (!photoTargetProduct.value) return

  const code = photoTargetProduct.value.code
  const val = photoUrlInput.value.trim()

  if (val) {
    customPhotos[code] = val
    syncPhotoToStore(code, val)
    ElMessage.success(`Updated photo for ${code}`)
  } else {
    delete customPhotos[code]
    syncPhotoToStore(code, '')
    ElMessage.info(`Reset photo for ${code}`)
  }

  photoDialogVisible.value = false
}

function handlePhotoFileUpload(uploadFile) {
  const rawFile = uploadFile?.raw

  if (!rawFile || !photoTargetProduct.value) return

  const reader = new FileReader()

  reader.onload = (e) => {
    const dataUrl = String(e.target?.result || '')

    if (!dataUrl) return

    const code = photoTargetProduct.value.code

    customPhotos[code] = dataUrl
    photoUrlInput.value = dataUrl

    syncPhotoToStore(code, dataUrl)

    ElMessage.success(`Uploaded photo for ${code}`)
    photoDialogVisible.value = false
  }

  reader.readAsDataURL(rawFile)
}

function syncPhotoToStore(code, photoValue) {
  const list = store.products || store.items

  if (!Array.isArray(list)) return

  const found = list.find(
    item => String(item.code || item._id || item.id) === String(code)
  )

  if (found) {
    found.image = photoValue
  }

  // Update photos only.
  // Never overwrite cart prices.
  posCart.value.forEach(cartItem => {
    if (String(cartItem.code) === String(code)) {
      cartItem.image = photoValue
    }
  })
}

// =====================================
// CART ACTIONS
// =====================================
function removePosItem(index) {
  posCart.value.splice(index, 1)
}

function handlePosRowCmd(cmd, index) {
  if (cmd === 'inc' && posCart.value[index]) {
    posCart.value[index].qty += 1
  } else if (cmd === 'remove') {
    removePosItem(index)
  }
}

function clearPosCart() {
  posCart.value = []
  posDiscountInput.value = 0

  ElMessage.info('បានសម្អាតបញ្ជីទំនិញ')
}

// =====================================
// TOTALS
// =====================================
const posSubTotal = computed(() =>
  posCart.value.reduce(
    (sum, item) =>
      sum +
      Math.max(
        0,
        Number(item.price || 0) * Number(item.qty || 0) -
        Number(item.discount || 0)
      ),
    0
  )
)

const posTotalDiscount = computed(() => {
  if (posDiscountType.value === 'percent') {
    return Math.round(
      (posSubTotal.value * Number(posDiscountInput.value || 0)) / 100
    )
  }

  return Number(posDiscountInput.value || 0)
})

const posTotalTax = computed(() => {
  const taxable = Math.max(
    0,
    posSubTotal.value - posTotalDiscount.value
  )

  return Math.round(
    (taxable * Number(posTaxRate.value || 0)) / 100
  )
})

const posGrandTotal = computed(() =>
  Math.max(
    0,
    posSubTotal.value -
    posTotalDiscount.value +
    posTotalTax.value
  )
)

// =====================================
// SAVE / PAY / HOLD
// =====================================
function submitPosOrder(actionType) {
  if (posCart.value.length === 0) {
    ElMessage.warning(
      'សូមជ្រើសរើសទំនិញយ៉ាងហោចណាស់មួយមុខជាមុនសិន។'
    )
    return
  }

  if (!Array.isArray(store.sales)) {
    store.sales = []
  }

  store.sales.unshift({
    _key: globalThis.crypto?.randomUUID?.() || `KEY-${Date.now()}`,

    _id: typeof generateModuleId === 'function'
      ? generateModuleId('sales')
      : `SL-${Date.now()}`,

    branchId: typeof generateBranchId === 'function'
      ? generateBranchId()
      : undefined,

    refNo: `${posForm.refPrefix}-${posForm.refNumber}`,
    date: posForm.date,
    customer: posForm.customer,
    employee: posForm.employee,
    warehouse: posForm.warehouse,
    saleCategory: posForm.saleCategory,
    cashAccount: posForm.cashAccount,

    items: posCart.value.map(item => ({
      ...item,
      photoSrc: resolveProductPhoto(item)
    })),

    subTotal: posSubTotal.value,
    discount: posTotalDiscount.value,
    tax: posTotalTax.value,
    total: posGrandTotal.value,

    status: actionType === 'Hold'
      ? 'Hold'
      : actionType === 'Pay'
        ? 'Paid'
        : 'Saved',

    createdAt: new Date().toISOString()
  })

  ElMessage.success(
    `${actionType} ជោគជ័យ! សរុប៖ ${formatRiel(posGrandTotal.value)}`
  )
}
</script>

<template>
  <div class="pos-screen">
    <div class="pos-split">

      <!-- LEFT PANE -->
      <section class="left-pane">
        <el-form
          label-position="left"
          label-width="96px"
          size="small"
          class="meta-form"
        >
          <el-row :gutter="14">
            <el-col :span="12">
              <el-form-item>
                <template #label>
                  <span><i class="req-star">*</i> Date</span>
                </template>

                <el-date-picker
                  v-model="posForm.date"
                  type="date"
                  format="DD/MM/YYYY"
                  value-format="DD/MM/YYYY"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>

            <el-col :span="12">
              <el-form-item>
                <template #label>
                  <span><i class="req-star">*</i> Customer</span>
                </template>

                <div class="customer-row">
                  <el-select
                    v-model="posForm.customer"
                    style="width: 100%"
                  >
                    <el-option label="ទូទៅ (General)" value="001" />
                    <el-option label="002 : អតិថិជន VIP" value="002" />
                  </el-select>

                  <el-button
                    :icon="CirclePlus"
                    circle
                    size="small"
                    class="add-cust-btn"
                  />
                </div>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="14">
            <el-col :span="12">
              <el-form-item>
                <template #label>
                  <span><i class="req-star">*</i> Employee</span>
                </template>

                <el-input
                  v-model="posForm.employee"
                  placeholder="Enter Emp Name"
                  clearable
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>

            <el-col :span="12">
              <el-form-item>
                <template #label>
                  <span><i class="req-star">*</i> Warehouse</span>
                </template>

                <el-select
                  v-model="posForm.warehouse"
                  style="width: 100%"
                >
                  <el-option label="ឃ្លាំងបៃតង" value="green" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="14">
            <el-col :span="12">
              <el-form-item>
                <template #label>
                  <span><i class="req-star">*</i> Sale Categ</span>
                </template>

                <el-select
                  v-model="posForm.saleCategory"
                  style="width: 100%"
                >
                  <el-option label="General" value="General" />
                  <el-option label="Wholesale" value="Wholesale" />
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :span="12">
              <el-form-item>
                <template #label>
                  <span><i class="req-star">*</i> Cash Acc</span>
                </template>

                <el-select
                  v-model="posForm.cashAccount"
                  style="width: 100%"
                >
                  <el-option
                    label="សាច់ប្រាក់ក្នុងដៃ (រៀល)"
                    value="11000"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>

        <!-- CATEGORY -->
        <div class="grid-section">
          <div class="category-strip">
            <div class="category-pills">
              <button
                v-for="cat in posCategories"
                :key="cat"
                type="button"
                class="cat-btn"
                :class="{ active: posSelectedCategory === cat }"
                @click="posSelectedCategory = cat"
              >
                {{ cat }}
              </button>
            </div>
          </div>

          <!-- SEARCH -->
          <div class="search-box">
            <el-input
              v-model="posSearchQuery"
              placeholder="Search items..."
              :prefix-icon="Search"
              clearable
              size="small"
            />
          </div>

          <!-- PRODUCT GRID -->
          <el-scrollbar height="515px" class="cards-scroll">
            <div class="product-grid">
              <div
                v-for="item in filteredPosProducts"
                :key="item.code"
                class="pos-item-card"
                @click="addPosProduct(item)"
              >
                <button
                  type="button"
                  class="photo-edit-btn"
                  title="Change Photo"
                  @click="(e) => openPhotoEditor(item, e)"
                >
                  <el-icon :size="12">
                    <Picture />
                  </el-icon>
                </button>

                <span class="pos-price-pill">
                  {{ formatRiel(item.price) }}
                </span>

                <div class="pos-thumb-wrap">
                  <img
                    :src="item.photoSrc"
                    :alt="item.name"
                    class="pos-thumb"
                    @error="(e) => onPhotoError(e, item)"
                  />
                </div>

                <div class="pos-item-caption">
                  {{ item.code }} : {{ item.name }}
                </div>
              </div>
            </div>
          </el-scrollbar>
        </div>
      </section>

      <!-- RIGHT PANE -->
      <section class="right-pane">
        <div class="cart-section">

          <!-- REF NUMBER -->
          <div class="ref-bar">
            <div class="ref-left">
              <span class="ref-text">Ref No</span>

              <el-input
                v-model="posForm.refPrefix"
                size="small"
                style="width: 52px"
              />

              <el-input
                v-model="posForm.refNumber"
                size="small"
                style="width: 140px"
              />

              <el-button
                :icon="Histogram"
                size="small"
                class="ref-icon-btn"
              />
            </div>

            <el-button
              :icon="Bell"
              circle
              size="small"
              class="bell-btn"
            />
          </div>

          <!-- CART TABLE -->
          <el-table
            :data="posCart"
            style="width: 100%"
            height="455"
            empty-text="No Data"
            header-cell-class-name="pos-th"
            cell-class-name="pos-td"
          >
            <el-table-column
              type="index"
              label="NO"
              width="52"
              align="center"
            />

            <el-table-column label="ITEM" min-width="230">
              <template #default="{ row }">
                <span class="item-code">{{ row.code }}</span>
                <span class="item-sep"> : </span>
                <span class="item-name">{{ row.name }}</span>
              </template>
            </el-table-column>

            <el-table-column
              label="QTY"
              width="90"
              align="center"
            >
              <template #default="{ row }">
                <el-input-number
                  v-model="row.qty"
                  :min="1"
                  :controls="false"
                  size="small"
                  class="inline-num"
                />
              </template>
            </el-table-column>

            <!-- EDITABLE PRICE -->
            <el-table-column
              label="PRICE"
              width="125"
              align="right"
            >
              <template #default="{ row }">
                <el-input
                  v-model.number="row.price"
                  type="number"
                  min="0"
                  step="0.01"
                  size="small"
                  class="price-input"
                  placeholder="Price"
                />
              </template>
            </el-table-column>

            <el-table-column
              label="DIS ($)"
              width="95"
              align="right"
            >
              <template #default="{ row }">
                <el-input-number
                  v-model="row.discount"
                  :min="0"
                  :precision="2"
                  :step="0.5"
                  :controls="false"
                  size="small"
                  class="inline-num"
                />
              </template>
            </el-table-column>

            <el-table-column
              label="AMOUNT"
              width="120"
              align="right"
            >
              <template #default="{ row }">
                <span class="bold-val">
                  {{
                    formatRiel(
                      Math.max(
                        0,
                        Number(row.price || 0) *
                        Number(row.qty || 0) -
                        Number(row.discount || 0)
                      )
                    )
                  }}
                </span>
              </template>
            </el-table-column>

            <el-table-column width="42" align="center">
              <template #header>
                <el-icon class="hdr-menu-icon">
                  <Operation />
                </el-icon>
              </template>

              <template #default="{ $index }">
                <el-dropdown
                  trigger="click"
                  @command="(cmd) => handlePosRowCmd(cmd, $index)"
                >
                  <span class="row-dots">⋮</span>

                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="inc">
                        +1 Quantity
                      </el-dropdown-item>

                      <el-dropdown-item command="remove">
                        Remove Item
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- CHECKOUT -->
        <div class="checkout-bar">
          <div class="checkout-left">
            <div class="shortcut-title">
              <span>Shortcut key</span>
              <el-icon class="help-icon">
                <QuestionFilled />
              </el-icon>
            </div>

            <div class="btn-pair">
              <el-button
                type="primary"
                class="btn-save"
                @click="submitPosOrder('Save')"
              >
                Save
              </el-button>

              <el-button
                type="primary"
                class="btn-pay"
                @click="submitPosOrder('Pay')"
              >
                Pay
              </el-button>
            </div>

            <div class="btn-pair">
              <el-button
                type="warning"
                class="btn-hold"
                @click="submitPosOrder('Hold')"
              >
                Hold
              </el-button>

              <el-button
                class="btn-cancel"
                @click="clearPosCart"
              >
                Cancel
              </el-button>
            </div>
          </div>

          <!-- TOTALS -->
          <div class="checkout-right">
            <div class="total-line">
              <span class="line-label">
                <i class="bullet">•</i>
                Sub Total
                <i class="info-dot">i</i>
              </span>

              <span class="line-val strong">
                {{ formatRiel(posSubTotal) }}
              </span>
            </div>

            <div class="discount-control-line">
              <div class="unit-toggle">
                <button
                  type="button"
                  class="unit-btn"
                  :class="{ active: posDiscountType === 'percent' }"
                  @click="posDiscountType = 'percent'"
                >
                  %
                </button>

                <button
                  type="button"
                  class="unit-btn"
                  :class="{ active: posDiscountType === 'amount' }"
                  @click="posDiscountType = 'amount'"
                >
                  ៛
                </button>
              </div>

              <el-input-number
                v-model="posDiscountInput"
                :min="0"
                :controls="false"
                size="small"
                class="disc-num"
              />
            </div>

            <div class="total-line">
              <span class="line-label">
                <i class="bullet">•</i>
                Total Discount
                <i class="info-dot">i</i>
              </span>

              <span class="line-val">
                {{ formatRiel(posTotalDiscount) }}
              </span>
            </div>

            <div class="total-line">
              <span class="line-label">
                <i class="bullet">•</i>
                Total Tax ({{ posTaxRate }}%)
                <i class="info-dot">i</i>
              </span>

              <span class="line-val">
                {{ formatRiel(posTotalTax) }}
              </span>
            </div>

            <div class="total-line grand">
              <span class="line-label strong">
                <i class="bullet">•</i>
                Total
                <i class="info-dot">i</i>
              </span>

              <span class="line-val strong">
                {{ formatRiel(posGrandTotal) }}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- PHOTO UPLOAD / URL DIALOG -->
    <el-dialog
      v-model="photoDialogVisible"
      :title="`Update Photo — ${photoTargetProduct?.code || ''}`"
      width="420px"
    >
      <div class="photo-modal-body">
        <div class="photo-preview-box">
          <img
            v-if="photoTargetProduct"
            :src="
              photoUrlInput.trim() ||
              resolveProductPhoto(photoTargetProduct)
            "
            alt="Preview"
            class="photo-preview-img"
            @error="(e) => onPhotoError(e, photoTargetProduct)"
          />
        </div>

        <el-upload
          accept="image/*"
          :show-file-list="false"
          :auto-upload="false"
          :on-change="handlePhotoFileUpload"
        >
          <el-button
            type="primary"
            plain
            style="width: 100%"
          >
            Upload Photo from Device
          </el-button>
        </el-upload>

        <el-input
          v-model="photoUrlInput"
          placeholder="Or paste image URL / /path/to/photo.png"
          clearable
        />
      </div>

      <template #footer>
        <el-button @click="photoDialogVisible = false">
          Cancel
        </el-button>

        <el-button
          type="primary"
          @click="applyPhotoUrl"
        >
          Save Photo
        </el-button>
      </template>
    </el-dialog>

    <!-- SUPPORT BUTTON -->
    <button
      type="button"
      class="float-chat-btn"
      title="Support"
      @click="ElMessage.info('POS Help Desk ready')"
    >
      <el-icon :size="18">
        <ChatDotRound />
      </el-icon>
    </button>
  </div>
</template>

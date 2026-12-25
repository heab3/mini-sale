
import { reactive } from 'vue'

export const store = reactive({
  employees: [],
  customers: [],
  categories: [],
  units: [],
  items: [],
  sales: [],
  // saleDetails: [],
  receipts: [],
  vendors: [],
  purchases: [],
  payments: []
})

// Generate ID for every module
export function generateModuleId(moduleKey) {
  const records = store[moduleKey] || []

  // Employee ID: EMP001, EMP002
  if (moduleKey === 'employees') {
    const maxId = records.reduce((max, record) => {
      const match = String(record._id || '').match(/^EMP(\d+)$/)
      return Math.max(max, match ? Number(match[1]) : 0)
    }, 0)

    return `EMP${String(maxId + 1).padStart(3, '0')}`
  }

  // Other IDs: 1, 2, 3
  const maxId = records.reduce((max, record) => {
    return Math.max(max, Number(record._id) || 0)
  }, 0)

  return String(maxId + 1)
}

// Generate Branch ID for all modules
export function generateBranchId() {
  const allRecords = Object.values(store).flat()

  const maxId = allRecords.reduce((max, record) => {
    const match = String(record.branchId || '').match(/^B(\d+)$/)

    return Math.max(max, match ? Number(match[1]) : 0)
  }, 0)

  return `B${String(maxId + 1).padStart(3, '0')}`
}

export const modules = {
  employees: {
    title: 'Employees',
    description: 'Manage your employees',
    fields: [
      { prop: 'fullName', label: 'Full Name', required: true },
      { prop: 'gender', label: 'Gender' },
      { prop: 'phone', label: 'Phone' },
      { prop: 'username', label: 'Username', required: true },
      { prop: 'role', label: 'Role' }
    ]
  },

  customers: {
    title: 'Customers',
    description: 'Manage your customers',
    fields: [
      { prop: 'fullName', label: 'Full Name', required: true },
      { prop: 'phone', label: 'Phone' },
      { prop: 'email', label: 'Email' },
      { prop: 'address', label: 'Address' }
    ]
  },

  categories: {
    title: 'Categories',
    description: 'Manage product categories',
    fields: [
      { prop: 'categoryName', label: 'Category Name', required: true },
      { prop: 'description', label: 'Description' }
    ]
  },

  units: {
    title: 'Units',
    description: 'Manage product units',
    fields: [
      { prop: 'unitName', label: 'Unit Name', required: true },
      { prop: 'description', label: 'Description' }
    ]
  },

  items: {
    title: 'Items',
    description: 'Manage your products and inventory',
    fields: [
      { prop: 'itemName', label: 'Item Name', required: true },
      { prop: 'category', label: 'Category' },
      { prop: 'unit', label: 'Unit' },
      { prop: 'barcode', label: 'Barcode' },
      { prop: 'costPrice', label: 'Cost Price', type: 'number' },
      { prop: 'salePrice', label: 'Sale Price', type: 'number' },
      { prop: 'stockQty', label: 'Stock Quantity', type: 'number' }
    ]
  },

  sales: {
    title: 'Sales',
    description: 'Manage customer sales',
    fields: [
      { prop: 'saleNumber', label: 'Sale Number', required: true },
      { prop: 'customer', label: 'Customer' },
      { prop: 'employee', label: 'Employee' },
      { prop: 'saleDate', label: 'Sale Date', type: 'date' },
      { prop: 'grandTotal', label: 'Grand Total', type: 'number' },
      { prop: 'status', label: 'Status' }
    ]
  },

  saleDetails: {
    title: 'Sale Details',
    description: 'Manage items sold in each sale',
    fields: [
      { prop: 'saleNumber', label: 'Sale Number' },
      { prop: 'itemName', label: 'Item Name' },
      { prop: 'qty', label: 'Quantity', type: 'number' },
      { prop: 'unitPrice', label: 'Unit Price', type: 'number' },
      { prop: 'subTotal', label: 'Subtotal', type: 'number' }
    ]
  },

  receipts: {
    title: 'Receipts',
    description: 'Manage sales receipts',
    fields: [
      { prop: 'receiptNumber', label: 'Receipt Number' },
      { prop: 'saleNumber', label: 'Sale Number' },
      { prop: 'receiptDate', label: 'Receipt Date', type: 'date' },
      { prop: 'amount', label: 'Amount', type: 'number' }
    ]
  },

  vendors: {
    title: 'Vendors',
    description: 'Manage suppliers',
    fields: [
      { prop: 'vendorName', label: 'Vendor Name', required: true },
      { prop: 'phone', label: 'Phone' },
      { prop: 'email', label: 'Email' },
      { prop: 'address', label: 'Address' }
    ]
  },

  purchases: {
    title: 'Purchases',
    description: 'Manage product purchases',
    fields: [
      { prop: 'purchaseNumber', label: 'Purchase Number' },
      { prop: 'vendor', label: 'Vendor' },
      { prop: 'purchaseDate', label: 'Purchase Date', type: 'date' },
      { prop: 'totalAmount', label: 'Total Amount', type: 'number' },
      { prop: 'status', label: 'Status' }
    ]
  },

  payments: {
    title: 'Payments',
    description: 'Manage payment records',
    fields: [
      { prop: 'paymentNumber', label: 'Payment Number' },
      { prop: 'paymentType', label: 'Payment Type' },
      { prop: 'reference', label: 'Reference' },
      { prop: 'paymentDate', label: 'Payment Date', type: 'date' },
      { prop: 'amount', label: 'Amount', type: 'number' },
      { prop: 'paymentMethod', label: 'Payment Method' }
    ]
  }
}

export const modules = {
  // =====================================
  // EMPLOYEES
  // =====================================
  employees: {
    title: 'Employees',
    description: 'Manage your employees',

    fields: [
      {
        prop: '_id',
        label: 'Employee ID',
        type: 'text',
        autoGenerate: true
      },
      {
        prop: 'name',
        label: 'Name',
        type: 'text',
        required: true,
        unique: true
      },
      {
        prop: 'telephone',
        label: 'Telephone',
        type: 'text'
      },
      {
         prop: 'status',
         label: 'Status',
          type: 'radio',
         required: true,
         defaultValue: 'Active',
        options: ['Active', 'Inactive']
      },
      {
        prop: 'branchId',
        label: 'Branch ID',
        type: 'text',
        autoGenerate: true
      }
    ]
  },

  // =====================================
  // CUSTOMERS
  // =====================================
  customers: {
  title: 'Customers',
  description: 'Manage your customers',

  fields: [
    {
      prop: '_id',
      label: 'ID',
      type: 'text',
      autoGenerate: true
    },
    {
      prop: 'name',
      label: 'Name',
      type: 'text',
      required: true,
      unique: true
    },
    {
      prop: 'address',
      label: 'Address',
      type: 'text'
    },
    {
      prop: 'telephone',
      label: 'Telephone',
      type: 'text'
    },
    
{
  prop: 'status',
  label: 'Status',
  type: 'radio',
  required: true,
  defaultValue: 'Active',
  options: ['Active', 'Inactive']
},

    {
      prop: 'branchId',
      label: 'Branch ID',
      type: 'text',
      autoGenerate: true
    }
  ]
},
  // =====================================
  // CATEGORIES
  // =====================================
  categories: {
    title: 'Categories',
    description: 'Manage product categories',

    fields: [
      {
        prop: '_id',
        label: 'ID',
        type: 'text',
        autoGenerate: true
      },
      {
        prop: 'name',
        label: 'Category Name',
        type: 'text',
        required: true,
        unique: true
      }
    ]
  },

  // =====================================
  // UNITS
  // =====================================
  units: {
    title: 'Units',
    description: 'Manage product units',

    fields: [
      {
        prop: '_id',
        label: 'ID',
        type: 'text',
        autoGenerate: true
      },
      {
        prop: 'name',
        label: 'Unit Name',
        type: 'text',
        required: true,
        unique: true
      }
    ]
  },

  // =====================================
  // ITEMS
  // =====================================
  

items: {
  title: 'Items',
  description: 'Manage your products and services',

  fields: [
    {
      prop: '_id',
      label: 'Item ID',
      type: 'text',
      autoGenerate: true
    },
    {
      prop: 'name',
      label: 'Item Name',
      type: 'text',
      required: true,
      unique: true
    },
    {
      prop: 'categoryId',
      label: 'Category',
      type: 'select',
      required: true,
      options: []
    },
    {
      prop: 'unitId',
      label: 'Unit',
      type: 'select',
      required: true,
      options: []
    },
    {
      prop: 'price',
      label: 'Sale Price',
      type: 'number'
    },
    {
      prop: 'cost',
      label: 'Purchase Cost',
      type: 'number'
    },
    {
      prop: 'memo',
      label: 'Memo',
      type: 'textarea'
    },
    {
      prop: 'status',
      label: 'Status',
      type: 'radio',
      required: true,
      defaultValue: 'Active',
      options: ['Active', 'Inactive']
    },
    {
      prop: 'itemType',
      label: 'Item Type',
      type: 'select',
      required: true,
      options: ['Inventory', 'Service']
    }
  ]
},

  // =====================================
  // SALES
  // =====================================
  sales: {
    title: 'Sales',
    description: 'Manage customer sales',

    fields: [
      {
        prop: '_id',
        label: 'ID',
        type: 'text',
        autoGenerate: true
      },
      {
        prop: 'tranDate',
        label: 'Transaction Date',
        type: 'date',
        required: true
      },
      {
        prop: 'employeeId',
        label: 'Employee ID',
        type: 'text',
        required: true
      },
      {
        prop: 'customerId',
        label: 'Customer ID',
        type: 'text'
      },
      {
        prop: 'grandTotal',
        label: 'Grand Total',
        type: 'number',
        required: true
      },
      {
        prop: 'status',
        label: 'Status',
        type: 'select',
        required: true,
        options: ['Pending', 'Completed', 'Cancelled']
      }
    ]
  },

  // =====================================
  // SALE DETAILS
  // =====================================
  // saleDetails: {
  //   title: 'Sale Details',
  //   description: 'Manage items sold in each sale',

  //   fields: [
  //     {
  //       prop: 'saleId',
  //       label: 'Sale ID',
  //       type: 'text',
  //       required: true
  //     },
  //     {
  //       prop: 'itemId',
  //       label: 'Item ID',
  //       type: 'text',
  //       required: true
  //     },
  //     {
  //       prop: 'qty',
  //       label: 'Quantity',
  //       type: 'number',
  //       required: true
  //     },
  //     {
  //       prop: 'unitPrice',
  //       label: 'Unit Price',
  //       type: 'number',
  //       required: true
  //     },
  //     {
  //       prop: 'subTotal',
  //       label: 'Subtotal',
  //       type: 'number',
  //       required: true
  //     }
  //   ]
  // },

  // =====================================
  // RECEIPTS
  // =====================================
  

receipts: {
  title: 'Receipts',
  description: 'Manage customer payments and receipts',

  fields: [
    {
      prop: '_id',
      label: 'Receipt ID',
      type: 'text',
      autoGenerate: true
    },
    {
      prop: 'tranDate',
      label: 'Transaction Date',
      type: 'date',
      required: true
    },
    {
      prop: 'customerId',
      label: 'Customer',
      type: 'select',
      required: true,
      options: []
    },
    {
      prop: 'employeeId',
      label: 'Employee',
      type: 'select',
      required: true,
      options: []
    },
    {
      prop: 'saleId',
      label: 'Sale',
      type: 'select',
      required: true,
      options: []
    },
    {
      prop: 'receive',
      label: 'Receive Amount',
      type: 'number',
      required: true
    },
    {
      prop: 'discount',
      label: 'Discount',
      type: 'number'
    },
    {
      prop: 'memo',
      label: 'Memo',
      type: 'textarea'
    },
    {
      prop: 'branchId',
      label: 'Branch ID',
      type: 'text',
      autoGenerate: true
    }
  ]
},


  // =====================================
  // VENDORS
  // =====================================
  
vendors: {
  title: 'Vendors',
  description: 'Manage your suppliers and vendors',

  fields: [
    {
      prop: '_id',
      label: 'Vendor ID',
      type: 'text',
      autoGenerate: true
    },
    {
      prop: 'name',
      label: 'Vendor Name',
      type: 'text',
      required: true,
      unique: true
    },
    {
      prop: 'address',
      label: 'Address',
      type: 'text'
    },
    {
      prop: 'telephone',
      label: 'Telephone',
      type: 'text'
    },
    {
      prop: 'status',
      label: 'Status',
      type: 'radio',
      required: true,
      defaultValue: 'Active',
      options: ['Active', 'Inactive']
    },
    {
      prop: 'branchId',
      label: 'Branch ID',
      type: 'text',
      autoGenerate: true
    }
  ]
},

  // =====================================
  // PURCHASES
  // =====================================
  purchases: {
    title: 'Purchases',
    description: 'Manage product purchases',

    fields: [
      {
        prop: '_id',
        label: 'ID',
        type: 'text',
        autoGenerate: true
      },
      {
        prop: 'tranDate',
        label: 'Transaction Date',
        type: 'date',
        required: true
      },
      {
        prop: 'vendorId',
        label: 'Vendor ID',
        type: 'text',
        required: true
      },
      {
        prop: 'totalAmount',
        label: 'Total Amount',
        type: 'number',
        required: true
      },
      {
        prop: 'status',
        label: 'Status',
        type: 'select',
        required: true,
        options: ['Pending', 'Completed', 'Cancelled']
      }
    ]
  },

  // =====================================
  // PAYMENTS
  // =====================================
  
  
payments: {
  title: 'Payments',
  description: 'Manage vendor payments',

  fields: [
    {
      prop: '_id',
      label: 'Payment ID',
      type: 'text',
      autoGenerate: true
    },
    {
       prop: 'tranDate',
      label: 'Transaction Date',
      type: 'date',
        required: true,
          defaultValue: new Date().toISOString().slice(0, 10)
    },
    {
      prop: 'vendorId',
      label: 'Vendor',
      type: 'select',
      required: true,
      options: []
    },
    {
      prop: 'employeeId',
      label: 'Employee',
      type: 'select',
      required: true,
      options: []
    },
    {
      prop: 'purchaseId',
      label: 'Purchase',
      type: 'select',
      required: true,
      options: []
    },
    {
      prop: 'paid',
      label: 'Paid Amount',
      type: 'number',
      required: true
    },
    {
      prop: 'discount',
      label: 'Discount',
      type: 'number'
    },
    {
      prop: 'memo',
      label: 'Memo',
      type: 'textarea'
    },
    {
      prop: 'branchId',
      label: 'Branch ID',
      type: 'text',
      autoGenerate: true
    }
  ]
},

}

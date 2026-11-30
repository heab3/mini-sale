import { reactive } from 'vue'

export const store = reactive({
  employees: [
    {
      id: 1,
      fullName: 'Admin User',
      gender: 'Male',
      phone: '012345678',
      username: 'admin',
      role: 'Admin'
    },
    {
      id: 2,
      fullName: 'John Smith',
      gender: 'Male',
      phone: '098765432',
      username: 'john',
      role: 'Employee'
    }
  ],

  customers: [
    {
      id: 1,
      fullName: 'Dara',
      phone: '012111222',
      email: 'dara@gmail.com',
      address: 'Phnom Penh'
    },
    {
      id: 2,
      fullName: 'Sokha',
      phone: '015333444',
      email: 'sokha@gmail.com',
      address: 'Siem Reap'
    }
  ],

  categories: [
    { id: 1, categoryName: 'Electronics', description: 'Electronic products' },
    { id: 2, categoryName: 'Food', description: 'Food products' },
    { id: 3, categoryName: 'Drinks', description: 'Drink products' }
  ],

  units: [
    { id: 1, unitName: 'Piece', description: 'Individual piece' },
    { id: 2, unitName: 'Box', description: 'Product box' },
    { id: 3, unitName: 'Kg', description: 'Kilogram' },
    { id: 4, unitName: 'Bottle', description: 'Liquid bottle' }
  ],

  items: [
    {
      id: 1,
      itemName: 'Computer Mouse',
      category: 'Electronics',
      unit: 'Piece',
      barcode: 'ITEM001',
      costPrice: 5,
      salePrice: 10,
      stockQty: 50
    },
    {
      id: 2,
      itemName: 'Coca Cola',
      category: 'Drinks',
      unit: 'Bottle',
      barcode: 'ITEM002',
      costPrice: 0.5,
      salePrice: 1,
      stockQty: 100
    }
  ],

  sales: [
    {
      id: 1,
      saleNumber: 'SALE-001',
      customer: 'Dara',
      employee: 'Admin User',
      saleDate: '2026-11-19',
      grandTotal: 120,
      status: 'Completed'
    }
  ],

  saleDetails: [
    {
      id: 1,
      saleNumber: 'SALE-001',
      itemName: 'Computer Mouse',
      qty: 2,
      unitPrice: 10,
      subTotal: 20
    }
  ],

  receipts: [
    {
      id: 1,
      receiptNumber: 'REC-001',
      saleNumber: 'SALE-001',
      receiptDate: '2026-11-19',
      amount: 120
    }
  ],

  vendors: [
    {
      id: 1,
      vendorName: 'ABC Company',
      phone: '012222333',
      email: 'abc@gmail.com',
      address: 'Phnom Penh'
    }
  ],

  purchases: [
    {
      id: 1,
      purchaseNumber: 'PUR-001',
      vendor: 'ABC Company',
      purchaseDate: '2026-11-19',
      totalAmount: 250,
      status: 'Completed'
    }
  ],

  payments: [
    {
      id: 1,
      paymentNumber: 'PAY-001',
      paymentType: 'Sale',
      reference: 'SALE-001',
      paymentDate: '2026-11-19',
      amount: 120,
      paymentMethod: 'Cash'
    }
  ]
})
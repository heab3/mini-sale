
import { createRouter, createWebHistory } from 'vue-router'

import AdminLayout from '../layouts/AdminLayout.vue'

import Dashboard from '../pages/Dashboard.vue'
import Employees from '../pages/Employees.vue'
import Customers from '../pages/Customers.vue'
import Categories from '../pages/Categories.vue'
import Units from '../pages/Units.vue'
import Items from '../pages/Items.vue'
import Sales from '../pages/Sales.vue'
import SaleDetails from '../pages/SaleDetails.vue'
import Receipts from '../pages/Receipts.vue'
import Vendors from '../pages/Vendors.vue'
import Payments from '../pages/Payments.vue'
import Settings from '../pages/Settings.vue'

// Purchase Form
import PurchaseForm from '../pages/PurchaseForm.vue'

const routes = [
  {
    path: '/',
    component: AdminLayout,
    children: [
      { path: '', name: 'Dashboard', component: Dashboard },
      { path: 'employees', name: 'Employees', component: Employees },
      { path: 'customers', name: 'Customers', component: Customers },
      { path: 'categories', name: 'Categories', component: Categories },
      { path: 'units', name: 'Units', component: Units },
      { path: 'items', name: 'Items', component: Items },
      { path: 'sales', name: 'Sales', component: Sales },
      // { path: 'sale-details', name: 'SaleDetails', component: SaleDetails },
      { path: 'receipts', name: 'Receipts', component: Receipts },
      { path: 'vendors', name: 'Vendors', component: Vendors },

      // Purchases: Show your existing Purchase Form
      {
        path: 'purchases',
        name: 'Purchases',
        component: PurchaseForm
      },

      { path: 'payments', name: 'Payments', component: Payments },
      { path: 'settings', name: 'Settings', component: Settings }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router

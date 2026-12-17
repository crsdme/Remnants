import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import Layout from '@/components/Layout'
import { LogoIcon } from '@/components/ui'
import { useAuthContext } from '@/contexts'
import { usePermission } from '@/utils/hooks/'

import * as Pages from '../containers'

import '@/app/App.css'

export default function App() {
  const authContenxt = useAuthContext()
  const isAuthChecked = authContenxt.state.isAuthChecked
  const [splashVisible, setSplashVisible] = useState(true)

  useEffect(() => {
    if (!isAuthChecked)
      return

    const timeoutId = window.setTimeout(() => setSplashVisible(false), 300)
    return () => window.clearTimeout(timeoutId)
  }, [isAuthChecked])

  return (
    <>
      {isAuthChecked && (
        <BrowserRouter>
          <Routes>
            <Route path="/" element={authContenxt.state.isAuthenticated ? <Layout /> : <Pages.LoginPage />}>
              <Route path="/" element={<Pages.DashboardPage />} />

              <Route
                path="/test"
                element={(<ProtectedRoute children={<Pages.TestPage />} permissions={['user.page']} />)}
              />

              <Route
                path="/orders"
                element={<ProtectedRoute children={<Pages.OrdersPage />} permissions={['order.page']} />}
              />
              <Route
                path="/orders/create"
                element={<ProtectedRoute children={<Pages.CreateOrderPage />} permissions={['order.page']} />}
              />
              <Route
                path="/orders/edit/:seq"
                element={<ProtectedRoute children={<Pages.EditOrderPage />} permissions={['order.page']} />}
              />
              <Route
                path="/orders/view/:seq"
                element={<ProtectedRoute children={<Pages.ViewOrderPage />} permissions={['order.page']} />}
              />

              <Route
                path="/categories"
                element={<ProtectedRoute children={<Pages.CategoriesPage />} permissions={['category.page']} />}
              />
              <Route
                path="/products"
                element={<ProtectedRoute children={<Pages.ProductsPage />} permissions={['product.page']} />}
              />
              <Route
                path="/products/import"
                element={<ProtectedRoute children={<Pages.ProductsImportPage />} permissions={['product.import']} />}
              />
              <Route
                path="/catalog/sync"
                element={<ProtectedRoute children={<Pages.SiteSyncPage />} permissions={['site.sync']} />}
              />
              <Route
                path="/product-properties-groups"
                element={<ProtectedRoute children={<Pages.ProductPropertiesGroupsPage />} permissions={['productPropertyGroup.page']} />}
              />
              <Route
                path="/product-properties"
                element={<ProtectedRoute children={<Pages.ProductPropertiesPage />} permissions={['productProperty.page']} />}
              />

              <Route
                path="/clients"
                element={<ProtectedRoute children={<Pages.ClientsPage />} permissions={['client.page']} />}
              />
              <Route
                path="/clients/view/:seq"
                element={<ProtectedRoute children={<Pages.ViewClientPage />} permissions={['client.page']} />}
              />
              <Route
                path="/users"
                element={(<ProtectedRoute children={<Pages.UsersPage />} permissions={['user.page']} />)}
              />
              <Route
                path="/users/roles"
                element={<ProtectedRoute children={<Pages.UserRolesPage />} permissions={['userRole.page']} />}
              />
              <Route
                path="/profile"
                element={<ProtectedRoute children={<Pages.ProfilePage />} permissions={['userProfile.page', 'userProfile.read']} />}
              />
              <Route
                path="/profile/:userId"
                element={<ProtectedRoute children={<Pages.ProfilePage />} permissions={['userProfile.page', 'userProfile.read']} />}
              />

              <Route
                path="/cashregisters"
                element={<ProtectedRoute children={<Pages.CashregistersPage />} permissions={['cashregister.page']} />}
              />
              <Route
                path="/cashregister-accounts"
                element={<ProtectedRoute children={<Pages.CashregisterAccountsPage />} permissions={['cashregisterAccount.page']} />}
              />
              <Route
                path="/money-transactions"
                element={<ProtectedRoute children={<Pages.MoneyTransactionsPage />} permissions={['moneyTransaction.page']} />}
              />
              <Route
                path="/balances"
                element={<ProtectedRoute children={<Pages.BalancesPage />} permissions={['balance.page']} />}
              />

              <Route
                path="/expenses"
                element={<ProtectedRoute children={<Pages.ExpensesPage />} permissions={['expense.page']} />}
              />
              <Route
                path="/settings/expense-categories"
                element={<ProtectedRoute children={<Pages.ExpenseCategoriesPage />} permissions={['expenseCategory.page']} />}
              />
              <Route
                path="/suppliers"
                element={<ProtectedRoute children={<Pages.SuppliersPage />} permissions={['supplier.page']} />}
              />
              <Route
                path="/suppliers/view/:seq"
                element={<ProtectedRoute children={<Pages.ViewSupplierPage />} permissions={['supplier.page']} />}
              />
              <Route
                path="/procurements"
                element={<ProtectedRoute children={<Pages.ProcurementsPage />} permissions={['procurement.page']} />}
              />
              <Route
                path="/procurements/pay/:procurementSeq"
                element={<ProtectedRoute children={<Pages.PayProcurementPage />} permissions={['procurement.page']} />}
              />

              <Route
                path="/procurements/create"
                element={<ProtectedRoute children={<Pages.CreateProcurementPage />} permissions={['procurement.page']} />}
              />
              <Route
                path="/procurements/edit/:seq"
                element={<ProtectedRoute children={<Pages.CreateProcurementPage />} permissions={['procurement.page']} />}
              />
              <Route
                path="/procurements/view/:seq"
                element={<ProtectedRoute children={<Pages.ViewProcurementPage />} permissions={['procurement.page']} />}
              />

              <Route
                path="/settings"
                element={<ProtectedRoute children={<Pages.SettingsLayout />} permissions={['settings.page']} />}
              >
                <Route
                  index
                  element={<ProtectedRoute children={<Pages.MainSettingsPage />} permissions={['settings.page']} />}
                />
                <Route
                  path="delivery"
                  element={<ProtectedRoute children={<Pages.DeliverySettingsPage />} permissions={['settings.page']} />}
                />
                <Route
                  path="diagnostics"
                  element={<ProtectedRoute children={<Pages.DiagnosticsSettingsPage />} permissions={['settings.page']} />}
                />
              </Route>

              <Route
                path="/settings/currencies"
                element={<ProtectedRoute children={<Pages.CurrenciesPage />} permissions={['currency.page']} />}
              />
              <Route
                path="/settings/audit-logs"
                element={<ProtectedRoute children={<Pages.AuditLogsPage />} permissions={['auditLog.page']} />}
              />
              <Route
                path="/settings/languages"
                element={<ProtectedRoute children={<Pages.LanguagesPage />} permissions={['language.page']} />}
              />
              <Route
                path="/settings/units"
                element={<ProtectedRoute children={<Pages.UnitsPage />} permissions={['unit.page']} />}
              />
              <Route
                path="/settings/delivery-services"
                element={<ProtectedRoute children={<Pages.DeliveryServicesPage />} permissions={['deliveryService.page']} />}
              />
              <Route
                path="/settings/order-statuses"
                element={<ProtectedRoute children={<Pages.OrderStatusesPage />} permissions={['orderStatus.page']} />}
              />
              <Route
                path="/settings/product-stock-statuses"
                element={<ProtectedRoute children={<Pages.ProductStockStatusesPage />} permissions={['productStockStatus.page']} />}
              />
              <Route
                path="/settings/order-sources"
                element={<ProtectedRoute children={<Pages.OrderSourcesPage />} permissions={['orderSource.page']} />}
              />
              <Route
                path="/settings/automations"
                element={<ProtectedRoute children={<Pages.AutomationsPage />} permissions={['automation.page']} />}
              />
              <Route
                path="/settings/sites"
                element={<ProtectedRoute children={<Pages.SitesPage />} permissions={['site.page']} />}
              />

              <Route
                path="/settings/stores"
                element={<ProtectedRoute children={<Pages.StoresPage />} permissions={['store.page']} />}
              />
              <Route
                path="/stores"
                element={<Navigate to="/settings/stores" replace />}
              />
              <Route
                path="/users/team-calendar"
                element={<ProtectedRoute children={<Pages.StoreTeamCalendarPage />} permissions={['workShift.edit', 'userProfile.read']} />}
              />
              <Route
                path="/stores/team-calendar"
                element={<Navigate to="/users/team-calendar" replace />}
              />
              <Route
                path="/warehouses"
                element={<ProtectedRoute children={<Pages.WarehousesPage />} permissions={['warehouse.page']} />}
              />
              <Route
                path="/warehouse-transactions"
                element={<ProtectedRoute children={<Pages.WarehouseTransactionsPage />} permissions={['warehouseTransaction.page']} />}
              />
              <Route
                path="/warehouse-transactions/create"
                element={<ProtectedRoute children={<Pages.WarehouseTransactionCreatePage />} permissions={['warehouseTransaction.in', 'warehouseTransaction.out', 'warehouseTransaction.transfer', 'warehouseTransaction.create']} />}
              />
              <Route
                path="/warehouse-transactions/receive/:seq"
                element={<ProtectedRoute children={<Pages.WarehouseTransactionReceivePage />} permissions={['warehouseTransaction.receive']} />}
              />
              <Route
                path="/warehouse-transactions/view/:seq"
                element={<ProtectedRoute children={<Pages.WarehouseTransactionViewPage />} permissions={['warehouseTransaction.read']} />}
              />
              <Route
                path="/barcodes"
                element={<ProtectedRoute children={<Pages.BarcodesPage />} permissions={['barcode.page']} />}
              />
              <Route
                path="/barcodes/create"
                element={<ProtectedRoute children={<Pages.CreateBarcodePage />} permissions={['barcode.create']} />}
              />
              <Route
                path="/barcodes/edit/:id"
                element={<ProtectedRoute children={<Pages.EditBarcodePage />} permissions={['barcode.edit']} />}
              />

              <Route
                path="/inventories"
                element={<ProtectedRoute children={<Pages.InventoriesPage />} permissions={['inventory.page']} />}
              />
              <Route
                path="/inventories/create"
                element={<ProtectedRoute children={<Pages.CreateInventoryPage />} permissions={['inventory.create']} />}
              />
              <Route
                path="/inventories/edit/:seq"
                element={<ProtectedRoute children={<Pages.CreateInventoryPage />} permissions={['inventory.create', 'inventory.edit']} />}
              />
              <Route
                path="/inventories/view/:seq"
                element={<ProtectedRoute children={<Pages.ViewInventoryPage />} permissions={['inventory.page']} />}
              />

              <Route
                path="/statistics/orders"
                element={<ProtectedRoute children={<Pages.OrderStatisticPage />} permissions={['orderStatistic.page']} />}
              />

              <Route path="*" element={<Pages.ErrorPage status={404} />} />
            </Route>
            <Route path="/login" element={<Pages.LoginPage />} />
            <Route path="*" element={<Pages.ErrorPage status={404} />} />
          </Routes>
        </BrowserRouter>
      )}
      {splashVisible && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center bg-background transition-opacity duration-300 ease-out ${isAuthChecked ? 'opacity-0' : 'opacity-100'}`}
        >
          <div className="flex animate-in fade-in-0 zoom-in-95 items-center gap-3 duration-500">
            <div className="flex size-9 items-center justify-center rounded-md bg-sidebar-primary">
              <LogoIcon className="size-5" />
            </div>
            <span className="text-lg font-semibold tracking-tight">Remnant</span>
          </div>
        </div>
      )}
    </>
  )
}

export function ProtectedRoute({ children, permissions }: { children: any, permissions: string[] }) {
  const hasAccess = usePermission(permissions)

  if (!hasAccess)
    return <Pages.ErrorPage status={403} />

  return children
}

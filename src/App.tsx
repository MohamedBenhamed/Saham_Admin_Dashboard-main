import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { LanguageProvider } from '@/contexts/LanguageContext'
import { AuthProvider } from '@/contexts/AuthContext'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { Dashboard } from '@/pages/Dashboard'
import { Users } from '@/pages/Users'
import { AddUserPage } from '@/features/user/presentation/pages/AddUserPage'
import { Investments } from '@/pages/Investments'
import { LoginPage } from '@/pages/LoginPage'
import { PropertyListPage } from '@/features/property/presentation/pages/PropertyListPage'
import { PropertyAddPage } from '@/features/property/presentation/pages/PropertyAddPage'
import { PropertyViewPage } from '@/features/property/presentation/pages/PropertyViewPage'
import { PropertyEditPage } from '@/features/property/presentation/pages/PropertyEditPage'
import { AddInvestmentPage } from '@/features/investment/presentation/pages/AddInvestmentPage'
import { Cities } from '@/pages/Cities'
import { AddCity } from '@/pages/AddCity'
import { EditCity } from '@/pages/EditCity'
import { PropertyTypes } from '@/pages/PropertyTypes'
import { AddPropertyType } from '@/pages/AddPropertyType'
import { EditPropertyType } from '@/pages/EditPropertyType'
import { Invoices } from '@/pages/Invoices'
import { AddInvoice } from '@/pages/AddInvoice'

// Placeholder components for other routes
const Wallets = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-bold text-gray-900">Wallets</h1>
      <p className="text-gray-600 mt-1">Manage user digital wallets and transactions</p>
    </div>
    <div className="text-center py-12">
      <p className="text-gray-500">Wallets management page coming soon...</p>
    </div>
  </div>
)

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Search,
  TrendingUp,
  TrendingDown,
  Building2,
  DollarSign,
} from 'lucide-react'
import { formatDate, formatCurrency } from '@/lib/utils'
import { transactionApi, Transaction } from '@/features/transaction/data/api/transactionApi'
import { useTranslation } from '@/hooks/useTranslation'

const Transactions = () => {
  const { t } = useTranslation()
  const [searchTerm, setSearchTerm] = useState('')
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch transactions on component mount
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setLoading(true)
        setError(null)
        console.log('Fetching transactions...')
        
        const data = await transactionApi.getAllTransactions()
        console.log('Transaction data:', data)
        
        setTransactions(data)
      } catch (err) {
        console.error('Error fetching transactions:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch transactions')
      } finally {
        setLoading(false)
      }
    }

    fetchTransactions()
  }, [])

  // Filter transactions based on search term
  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = 
      transaction.propertyTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.apUsName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.typeTransaction.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch
  })

  const getTransactionTypeBadge = (type: string) => {
    if (type === 'Buy') {
      return (
        <Badge variant="default" className="bg-green-100 text-green-800 border-green-200">
          <TrendingUp className="w-3 h-3 mr-1" />
          {t('buy')}
        </Badge>
      )
    } else {
      return (
        <Badge variant="default" className="bg-red-100 text-red-800 border-red-200">
          <TrendingDown className="w-3 h-3 mr-1" />
          {t('sell')}
        </Badge>
      )
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">حركات الاستثمار</h1>
          <p className="text-gray-600 mt-1">عرض وإدارة جميع حركات الاستثمار في المنصة</p>
        </div>
      </div>

      {/* Filters and Search */}
      <Card className="transition-all duration-500 ease-out hover:shadow-2xl hover:shadow-blue-300/60 hover:scale-105 hover:-translate-y-1 border border-blue-200/50 bg-gradient-to-br from-white to-blue-50/30 hover:from-blue-50/50 hover:to-blue-100/40">
        <CardHeader>
          <CardTitle className="transition-colors duration-300 hover:text-blue-700">{t('transactionManagement')}</CardTitle>
          <CardDescription className="transition-colors duration-300 hover:text-blue-600">{t('searchAndFilterTransactions')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder={t('searchTransactionsPlaceholder')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>

          {/* Transactions Table */}
          <div className="border border-gray-200 rounded-large overflow-hidden">
            {loading ? (
              <div className="p-8 text-center">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">جاري تحميل المعاملات...</p>
              </div>
            ) : error ? (
              <div className="p-8 text-center">
                <p className="text-red-600">خطأ: {error}</p>
                <Button 
                  onClick={() => window.location.reload()} 
                  className="mt-4"
                  variant="outline"
                >
                  إعادة المحاولة
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('transactionId')}</TableHead>
                    <TableHead>{t('transactionType')}</TableHead>
                    <TableHead>{t('sharesCount')}</TableHead>
                    <TableHead>{t('pricePerShare')}</TableHead>
                    <TableHead>{t('transactionDate')}</TableHead>
                    <TableHead>{t('propertyTitle')}</TableHead>
                    <TableHead>{t('propertyPrice')}</TableHead>
                    <TableHead>{t('investorName')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransactions.map((transaction) => (
                    <TableRow key={transaction.idTransaction}>
                      <TableCell>
                        <div className="font-medium text-gray-900">
                          #{transaction.idTransaction}
                        </div>
                      </TableCell>
                      <TableCell>
                        {getTransactionTypeBadge(transaction.typeTransaction)}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-gray-600">
                          {transaction.countShares}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-gray-900 flex items-center">
                          <DollarSign className="w-4 h-4 mr-1 text-green-600" />
                          {formatCurrency(transaction.sellPricePerShare)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-gray-600">
                          {formatDate(transaction.backEndInsertDate)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-gray-600 flex items-center">
                          <Building2 className="w-4 h-4 mr-1 text-blue-600" />
                          {transaction.propertyTitle}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-gray-900 flex items-center">
                          <DollarSign className="w-4 h-4 mr-1 text-blue-600" />
                          {formatCurrency(transaction.propertyPrice)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-gray-600 font-medium">
                          {transaction.apUsName}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>

          {!loading && !error && filteredTransactions.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">{t('noTransactionsFound')}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

const Analytics = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
      <p className="text-gray-600 mt-1">Platform analytics and insights</p>
    </div>
    <div className="text-center py-12">
      <p className="text-gray-500">Analytics dashboard coming soon...</p>
    </div>
  </div>
)

const Reports = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-bold text-gray-900">Reports</h1>
      <p className="text-gray-600 mt-1">Generate and view platform reports</p>
    </div>
    <div className="text-center py-12">
      <p className="text-gray-500">Reports page coming soon...</p>
    </div>
  </div>
)

const Notifications = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
      <p className="text-gray-600 mt-1">Manage platform notifications</p>
    </div>
    <div className="text-center py-12">
      <p className="text-gray-500">Notifications management coming soon...</p>
    </div>
  </div>
)

const Settings = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
      <p className="text-gray-600 mt-1">Platform configuration and settings</p>
    </div>
    <div className="text-center py-12">
      <p className="text-gray-500">Settings page coming soon...</p>
    </div>
  </div>
)

const Help = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-bold text-gray-900">Help & Support</h1>
      <p className="text-gray-600 mt-1">Get help and support for the admin dashboard</p>
    </div>
    <div className="text-center py-12">
      <p className="text-gray-500">Help documentation coming soon...</p>
    </div>
  </div>
)

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <Router>
          <div className="App">
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<LoginPage />} />
              
              {/* Protected admin routes */}
              <Route path="/admin" element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }>
                <Route index element={<Dashboard />} />
                <Route path="users" element={<Users />} />
                <Route path="users/add" element={<AddUserPage />} />
                <Route path="investments" element={<Investments />} />
                <Route path="properties" element={<PropertyListPage />} />
                <Route path="properties/add" element={<PropertyAddPage />} />
                <Route path="properties/view/:id" element={<PropertyViewPage />} />
                <Route path="properties/edit/:id" element={<PropertyEditPage />} />
                <Route path="investments/add/:propertyId" element={<AddInvestmentPage />} />
                <Route path="settings/cities" element={<Cities />} />
                <Route path="settings/cities/add" element={<AddCity />} />
                <Route path="settings/cities/edit/:id" element={<EditCity />} />
                <Route path="settings/property-types" element={<PropertyTypes />} />
                <Route path="settings/property-types/add" element={<AddPropertyType />} />
                <Route path="settings/property-types/edit/:id" element={<EditPropertyType />} />
                <Route path="invoices" element={<Invoices />} />
                <Route path="invoices/add" element={<AddInvoice />} />
                <Route path="wallets" element={<Wallets />} />
                <Route path="transactions" element={<Transactions />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="reports" element={<Reports />} />
                <Route path="notifications" element={<Notifications />} />
                <Route path="settings" element={<Settings />} />
                <Route path="help" element={<Help />} />
              </Route>
              
              {/* Default redirects */}
              <Route path="/" element={<Navigate to="/admin" replace />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </LanguageProvider>
  )
}

export default App

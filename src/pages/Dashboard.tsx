import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useTranslation } from '@/hooks/useTranslation'
import {
  Users,
  Building2,
  DollarSign,
  TrendingUp,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  TrendingDown,
} from 'lucide-react'
import { formatCurrency, formatNumber, formatDate } from '@/lib/utils'
import { transactionApi, Transaction } from '@/features/transaction/data/api/transactionApi'

// Mock data - in a real app, this would come from an API
const getStats = (t: (key: string) => string) => [
  {
    title: t('totalUsers'),
    value: '2,543',
    change: '+12.5%',
    changeType: 'positive' as const,
    icon: Users,
    description: t('activeRegisteredUsers'),
  },
  {
    title: t('totalInvestments'),
    value: '1,247',
    change: '+8.2%',
    changeType: 'positive' as const,
    icon: Building2,
    description: t('activeInvestmentProperties'),
  },
  {
    title: t('totalVolume'),
    value: '$12.4M',
    change: '+15.3%',
    changeType: 'positive' as const,
    icon: DollarSign,
    description: t('totalInvestmentVolume'),
  },
]

const recentActivities = [
  {
    id: 1,
    type: 'user_registration',
    message: 'New user registered: John Doe',
    time: '2 minutes ago',
    status: 'success',
  },
  {
    id: 2,
    type: 'investment_created',
    message: 'New investment property added: Downtown Office Building',
    time: '15 minutes ago',
    status: 'info',
  },
  {
    id: 3,
    type: 'transaction',
    message: 'Large transaction processed: $50,000',
    time: '1 hour ago',
    status: 'success',
  },
  {
    id: 4,
    type: 'user_verification',
    message: 'User verification pending: Sarah Wilson',
    time: '2 hours ago',
    status: 'warning',
  },
]


export function Dashboard() {
  const { t } = useTranslation()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch recent transactions on component mount
  useEffect(() => {
    const fetchRecentTransactions = async () => {
      try {
        setLoading(true)
        setError(null)
        console.log('Fetching recent transactions for dashboard...')
        
        const data = await transactionApi.getAllTransactions()
        console.log('Dashboard transaction data:', data)
        
        // Get only the 5 most recent transactions
        const recentTransactions = data.slice(0, 5)
        setTransactions(recentTransactions)
      } catch (err) {
        console.error('Error fetching recent transactions:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch transactions')
      } finally {
        setLoading(false)
      }
    }

    fetchRecentTransactions()
  }, [])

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
          <h1 className="text-3xl font-bold text-gray-900">{t('dashboard')}</h1>
          <p className="text-gray-600 mt-1">{t('welcomeBack')}</p>
        </div>
        {/* Buttons removed */}
      </div>

      {/* Simple test content removed */}


      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {getStats(t).map((stat) => (
          <Card key={stat.title} className="admin-card admin-card-hover transition-all duration-500 ease-out hover:shadow-2xl hover:shadow-blue-300/60 hover:scale-110 hover:-translate-y-2 border border-blue-200/50 bg-gradient-to-br from-white to-blue-50/30 hover:from-blue-50/50 hover:to-blue-100/40">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-5 w-5 text-blue-600 transition-colors duration-300 hover:text-blue-700" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 transition-colors duration-300 hover:text-blue-700">{stat.value}</div>
              <div className="flex items-center space-x-2 mt-1">
                {stat.changeType === 'positive' ? (
                  <ArrowUpRight className="h-4 w-4 text-success" />
                ) : (
                  <ArrowDownRight className="h-4 w-4 text-error" />
                )}
                <span className={`text-sm ${
                  stat.changeType === 'positive' ? 'text-success' : 'text-error'
                }`}>
                  {stat.change}
                </span>
                <span className="text-sm text-gray-500">{t('fromLastMonth')}</span>
              </div>
              <p className="text-xs text-gray-500 mt-2">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Cards removed */}

      {/* Recent Transactions */}
      <Card className="transition-all duration-500 ease-out hover:shadow-2xl hover:shadow-blue-300/60 hover:scale-105 hover:-translate-y-1 border border-blue-200/50 bg-gradient-to-br from-white to-blue-50/30 hover:from-blue-50/50 hover:to-blue-100/40">
        <CardHeader>
          <CardTitle className="transition-colors duration-300 hover:text-blue-700">آخر المعاملات</CardTitle>
          <CardDescription>أحدث 5 معاملات في النظام</CardDescription>
        </CardHeader>
        <CardContent>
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
                    <TableHead>{t('investorName')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((transaction) => (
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

          {!loading && !error && transactions.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">لا توجد معاملات حديثة</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

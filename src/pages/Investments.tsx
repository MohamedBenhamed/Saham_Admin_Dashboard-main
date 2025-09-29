import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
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
  Filter,
  Eye,
  Edit,
  Plus,
  X,
  Building2,
  MapPin,
  DollarSign,
  TrendingUp,
  Users,
  AlertTriangle,
} from 'lucide-react'
import { formatDate, formatCurrency, formatNumber, getStatusColor } from '@/lib/utils'
import { Property } from '@/features/property/domain/entities/Property'
import { propertyApi } from '@/features/property/data/api/propertyApi'
import { useCityName } from '@/hooks/useCity'
import { usePropertyTypeName } from '@/hooks/usePropertyType'
import { useTranslation } from '@/hooks/useTranslation'

// Investment interface based on the API response
interface Investment {
  id: number;
  title: string;
  createdAt: string;
  views: number;
  description: string;
  totalShares: number;
  sharePrice: number;
  availableShares: number;
  durationByMonths: number;
  minInvestment: number;
  downPayment: number;
  monthlyPayment: number;
  paymentPeriodByMonths: number;
  endDate: string;
  status: string;
  isDeleted: number;
  property: any;
  propertyId: number;
  userInvestments: any;
}


// Component to display city name by ID
const CityNameCell: React.FC<{ cityId?: number; fallback?: string }> = ({ cityId, fallback = 'N/A' }) => {
  const { cityName, loading } = useCityName(cityId);
  
  if (loading) {
    return <span className="text-gray-400">Loading...</span>;
  }
  
  return <span>{cityName || fallback}</span>;
};

// Component to display property type name by ID
const PropertyTypeNameCell: React.FC<{ typePropertyId?: number; fallback?: string }> = ({ typePropertyId, fallback = 'Unknown' }) => {
  const { propertyTypeName, loading } = usePropertyTypeName(typePropertyId);
  
  if (loading) {
    return <span className="text-gray-400">Loading...</span>;
  }
  
  return <span>{propertyTypeName || fallback}</span>;
};

export function Investments() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('active') // 'active', 'pending'
  const [investments, setInvestments] = useState<Investment[]>([])
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [stopConfirm, setStopConfirm] = useState<{ show: boolean; investment: Investment | null }>({
    show: false,
    investment: null
  })

  // Fetch investments and properties on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        console.log('Fetching investments and properties...')
        
        // Fetch investments from the Investment API
        const investmentResponse = await fetch('http://161.97.100.109:7001/api/Investment/getAllInvestment', {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        });

        if (!investmentResponse.ok) {
          throw new Error(`HTTP error! status: ${investmentResponse.status}`);
        }

        const investmentData = await investmentResponse.json();
        console.log('Investment data received:', investmentData);
        setInvestments(investmentData);

        // Fetch properties from Property API
        const propertyResponse = await fetch('http://161.97.100.109:7001/api/Property/getAllProperty', {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        });

        if (!propertyResponse.ok) {
          throw new Error(`HTTP error! status: ${propertyResponse.status}`);
        }

        const propertyData = await propertyResponse.json();
        console.log('Property data received:', propertyData);
        
        // Filter properties with status "1" (pending) and convert to Property entities
        const pendingProperties = propertyData
          .filter((propertyData: any) => propertyData.status === "1")
          .map((propertyData: any) => {
            try {
              return Property.fromAPIResponse(propertyData)
            } catch (error) {
              console.warn('Failed to create Property entity from API data:', propertyData, error)
              return null
            }
          })
          .filter((property: Property | null) => property !== null) as Property[]
        
        console.log('Pending properties created:', pendingProperties)
        setProperties(pendingProperties)
      } catch (err) {
        console.error('Error fetching data:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch data')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // Filter investments based on search term
  const filteredInvestments = investments.filter(investment => {
    const matchesSearch = investment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         investment.description.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch
  })

  // Filter properties based on search term
  const filteredProperties = properties.filter(property => {
    const matchesSearch = property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         property.location.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch
  })

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'active':
        return 'success'  // Green for Active
      case 'pending':
        return 'warning'  // Orange for Pending
      case 'completed':
        return 'info'
      case 'cancelled':
        return 'error'
      default:
        return 'secondary'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active':
        return 'نشط'
      case 'pending':
        return 'معلق'
      case 'completed':
        return 'مكتمل'
      case 'cancelled':
        return 'ملغي'
      default:
        return 'غير معروف'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Apartment':
        return '🏢'
      case 'House':
        return '🏠'
      case 'Villa':
        return '🏰'
      case 'Commercial':
        return '🏪'
      case 'Land':
        return '🌍'
      default:
        return '🏗️'
    }
  }

  // Handler functions for action buttons
  const handleViewInvestment = (investment: Investment) => {
    console.log('Viewing investment:', investment)
    // TODO: Navigate to investment details page
    alert(`Viewing investment "${investment.title}"...`)
  }

  const handleEditInvestment = (investment: Investment) => {
    console.log('Editing investment:', investment)
    // TODO: Navigate to edit investment page
    alert(`Editing investment "${investment.title}"...`)
  }

  const handleStopInvestment = (investment: Investment) => {
    console.log('Stopping investment:', investment)
    setStopConfirm({ show: true, investment })
  }

  const confirmStopInvestment = async () => {
    if (stopConfirm.investment) {
      try {
        console.log('Stopping investment:', stopConfirm.investment.id)
        
        const response = await fetch(`http://161.97.100.109:7001/api/Investment/isStopInvestmentId/${stopConfirm.investment.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify({
            isStopped: 1
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        console.log('Investment stopped successfully:', result);
        
        // Refresh the investments list
        // You might want to refetch the data here
        setStopConfirm({ show: false, investment: null })
      } catch (err) {
        console.error('Error stopping investment:', err);
        setStopConfirm({ show: false, investment: null })
      }
    }
  }

  const cancelStopInvestment = () => {
    setStopConfirm({ show: false, investment: null })
  }

  const handleAddToInvestment = (property: Property) => {
    console.log('Adding property to investment:', property)
    // Navigate to add investment page
    navigate(`/admin/investments/add/${property.id}`)
  }

  const handleEditProperty = (property: Property) => {
    console.log('Editing property:', property)
    // TODO: Implement edit property logic
    // This could navigate to the edit page or open an edit modal
    alert(`Editing "${property.title}"...`)
  }

  const handleStopPropertyInvestment = (property: Property) => {
    console.log('Stopping investment for property:', property)
    // TODO: Implement stop investment logic
    alert(`Stopping investment for "${property.title}"...`)
  }

  const handleViewProperty = (property: Property) => {
    console.log('Viewing property:', property)
    // Navigate to property view page
    navigate(`/admin/properties/view/${property.id}`)
  }


  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{t('investments')}</h1>
          <p className="text-gray-600 mt-1">{t('manageInvestmentProperties')}</p>
        </div>
        {/* Add Investment button removed */}
      </div>


      {/* Filters and Search */}
      <Card className="transition-all duration-500 ease-out hover:shadow-2xl hover:shadow-blue-300/60 hover:scale-105 hover:-translate-y-1 border border-blue-200/50 bg-gradient-to-br from-white to-blue-50/30 hover:from-blue-50/50 hover:to-blue-100/40">
        <CardHeader>
          <CardTitle className="transition-colors duration-300 hover:text-blue-700">{t('investmentManagement')}</CardTitle>
          <CardDescription className="transition-colors duration-300 hover:text-blue-600">{t('searchAndFilterInvestments')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder={t('searchInvestmentsPlaceholder')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            {/* Status Filter Dropdown */}
            <div className="flex gap-2">
              <div className="min-w-[200px]">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="active">الاستثمارات النشطة</option>
                  <option value="pending">العقارات المعلقة</option>
                </select>
              </div>
            </div>
          </div>

          {/* Active Investments Table */}
          {statusFilter === 'active' && (
            <div className="border border-gray-200 rounded-large overflow-hidden">
              {loading ? (
                <div className="p-8 text-center">
                  <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-600">جاري تحميل الاستثمارات...</p>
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
                      <TableHead>الاستثمار</TableHead>
                      <TableHead>السعر لكل سهم</TableHead>
                      <TableHead>إجمالي الأسهم</TableHead>
                      <TableHead>الأسهم المتاحة</TableHead>
                      <TableHead>الحالة</TableHead>
                      <TableHead>تاريخ الانتهاء</TableHead>
                      <TableHead className="text-right">{t('actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredInvestments.map((investment) => (
                      <TableRow key={investment.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium text-gray-900">
                              {investment.title}
                            </div>
                            <div className="text-sm text-gray-500 mt-1">
                              {investment.description}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-gray-900">
                            {formatCurrency(investment.sharePrice)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-gray-600">
                            {investment.totalShares} سهم
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-gray-600">
                            {investment.availableShares} سهم
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadgeVariant(investment.status)}>
                            {getStatusLabel(investment.status)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {formatDate(investment.endDate)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <Button 
                              size="sm" 
                              variant="default"
                              className="bg-blue-600 hover:bg-blue-700 text-white"
                              onClick={() => handleViewInvestment(investment)}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              عرض التفاصيل
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="bg-yellow-50 border-yellow-200 text-yellow-700 hover:bg-yellow-100"
                              onClick={() => handleEditInvestment(investment)}
                            >
                              <Edit className="w-4 h-4 mr-1" />
                              تعديل
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              onClick={() => handleStopInvestment(investment)}
                            >
                              إيقاف الاستثمار
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          )}

          {/* Pending Properties Table */}
          {statusFilter === 'pending' && (
            <div className="border border-gray-200 rounded-large overflow-hidden">
              {loading ? (
                <div className="p-8 text-center">
                  <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-600">جاري تحميل العقارات...</p>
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
                      <TableHead>{t('property')}</TableHead>
                      <TableHead>{t('type')}</TableHead>
                      <TableHead>{t('price')}</TableHead>
                      <TableHead>{t('location')}</TableHead>
                      <TableHead>الحالة</TableHead>
                      <TableHead>{t('created')}</TableHead>
                      <TableHead className="text-right">{t('actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProperties.map((property) => (
                      <TableRow key={property.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium text-gray-900 flex items-center">
                              <span className="mr-2">{getTypeIcon(property.propertyType)}</span>
                              {property.title}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            <PropertyTypeNameCell typePropertyId={property.typePropertyId} fallback={property.propertyType} />
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-gray-900">
                            {property.getFormattedPrice()}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-gray-600">
                            <CityNameCell cityId={property.cityId} fallback={property.location} />
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="warning">
                            معلق
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {formatDate(property.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <Button 
                              size="sm" 
                              variant="default"
                              className="bg-blue-600 hover:bg-blue-700 text-white"
                              onClick={() => handleAddToInvestment(property)}
                            >
                              <Plus className="w-4 h-4 mr-1" />
                              {t('addToInvestment')}
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleViewProperty(property)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          )}

          {/* Empty State Messages */}
          {!loading && !error && statusFilter === 'active' && filteredInvestments.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">لم يتم العثور على استثمارات نشطة تطابق معايير البحث.</p>
            </div>
          )}

          {!loading && !error && statusFilter === 'pending' && filteredProperties.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">لم يتم العثور على عقارات معلقة تطابق معايير البحث.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stop Investment Confirmation Dialog */}
      {stopConfirm.show && stopConfirm.investment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardContent className="p-6">
              <div className="flex items-center mb-4">
                <AlertTriangle className="w-8 h-8 text-red-500 mr-3" />
                <h3 className="text-lg font-semibold text-gray-900">
                  تأكيد الإجراء
                </h3>
              </div>
              
              <p className="text-gray-600 mb-6">
                هل أنت متأكد من أنك تريد إيقاف الاستثمار <strong>"{stopConfirm.investment.title}"</strong>؟
              </p>
              
              <div className="flex justify-end space-x-3">
                <Button
                  variant="outline"
                  onClick={cancelStopInvestment}
                  className="text-gray-600 hover:text-gray-700"
                >
                  لا
                </Button>
                <Button
                  onClick={confirmStopInvestment}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  نعم
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

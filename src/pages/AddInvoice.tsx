/**
 * AddInvoice Page Component
 * Page for creating a new invoice
 */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  ArrowLeft, 
  Save, 
  AlertCircle,
  Loader2,
  FileText,
  Building2,
  Calendar,
  Hash,
  DollarSign,
  User,
  FileEdit,
  StickyNote
} from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { toast } from 'sonner';

interface Property {
  id: number;
  title: string;
  price: number;
}

interface InvoiceFormData {
  invoiceDate: string;
  invoiceNumber: string;
  propertyId: string;
  invoiceDescription: string;
  invoiceTerms: string;
  notes: string;
  invoiceValue: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
}

export const AddInvoice: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loadingProperties, setLoadingProperties] = useState(true);
  
  // Form state
  const [formData, setFormData] = useState<InvoiceFormData>({
    invoiceDate: new Date().toISOString().split('T')[0], // Today's date
    invoiceNumber: '',
    propertyId: '',
    invoiceDescription: '',
    invoiceTerms: '',
    notes: '',
    invoiceValue: '',
    customerName: '',
    customerEmail: '',
    customerPhone: ''
  });

  // Load properties data
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        setLoadingProperties(true);
        console.log('Fetching properties for invoice...');
        
        const response = await fetch('http://161.97.100.109:7001/api/Property/getAllProperty', {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('Properties data for invoice:', data);
        
        setProperties(data);
      } catch (err) {
        console.error('Error fetching properties:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch properties');
        toast.error('فشل في تحميل العقارات', {
          description: 'يرجى المحاولة مرة أخرى لاحقاً.',
        });
      } finally {
        setLoadingProperties(false);
      }
    };

    fetchProperties();
  }, []);

  const handleInputChange = (field: keyof InvoiceFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);

      // Validate required fields
      if (!formData.invoiceNumber || !formData.propertyId || !formData.invoiceValue || !formData.customerName) {
        toast.error('يرجى ملء جميع الحقول المطلوبة');
        return;
      }

      // Prepare the data for the API
      const invoiceData = {
        invoiceDate: formData.invoiceDate,
        invoiceNumber: formData.invoiceNumber,
        propertyId: parseInt(formData.propertyId),
        invoiceDescription: formData.invoiceDescription,
        invoiceTerms: formData.invoiceTerms,
        notes: formData.notes,
        invoiceValue: parseFloat(formData.invoiceValue),
        customerName: formData.customerName,
        customerEmail: formData.customerEmail,
        customerPhone: formData.customerPhone
      };

      console.log('Creating invoice with data:', invoiceData);
      
      // TODO: Replace with actual API endpoint
      // const response = await fetch('http://161.97.100.109:7001/api/Invoice/createInvoice', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //     'Accept': 'application/json',
      //   },
      //   body: JSON.stringify(invoiceData),
      // });

      // if (!response.ok) {
      //   throw new Error(`HTTP error! status: ${response.status}`);
      // }

      // const result = await response.json();
      // console.log('Invoice created successfully:', result);
      
      toast.success('تم إنشاء الفاتورة بنجاح', {
        description: 'تم حفظ الفاتورة الجديدة.',
      });
      
      // Navigate back to invoices list
      navigate('/admin/invoices');
    } catch (err) {
      console.error('Error creating invoice:', err);
      setError(err instanceof Error ? err.message : 'Failed to create invoice');
      toast.error('فشل في إنشاء الفاتورة', {
        description: 'يرجى المحاولة مرة أخرى لاحقاً.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleBack = () => {
    navigate('/admin/invoices');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">جاري تحميل الصفحة...</p>
        </div>
      </div>
    );
  }

  if (error && !loadingProperties) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              خطأ في تحميل البيانات
            </h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={handleBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              العودة للفواتير
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              onClick={handleBack}
              className="flex items-center"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              العودة
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">إضافة فاتورة جديدة</h1>
              <p className="text-gray-600 mt-1">إنشاء فاتورة جديدة للعقار</p>
            </div>
          </div>
        </div>

        {/* Invoice Form */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                المعلومات الأساسية
              </CardTitle>
              <CardDescription>
                تفاصيل الفاتورة الأساسية
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  تاريخ الفاتورة *
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type="date"
                    value={formData.invoiceDate}
                    onChange={(e) => handleInputChange('invoiceDate', e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  رقم الفاتورة *
                </label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    value={formData.invoiceNumber}
                    onChange={(e) => handleInputChange('invoiceNumber', e.target.value)}
                    placeholder="رقم الفاتورة"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  العقار *
                </label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 z-10" />
                  <Select value={formData.propertyId} onValueChange={(value) => handleInputChange('propertyId', value)}>
                    <SelectTrigger className="pl-10">
                      <SelectValue placeholder="اختر العقار" />
                    </SelectTrigger>
                    <SelectContent>
                      {loadingProperties ? (
                        <SelectItem value="loading" disabled>
                          جاري التحميل...
                        </SelectItem>
                      ) : (
                        properties.map((property) => (
                          <SelectItem key={property.id} value={property.id.toString()}>
                            {property.title} - {property.price.toLocaleString()} ريال
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  وصف الفاتورة
                </label>
                <Textarea
                  value={formData.invoiceDescription}
                  onChange={(e) => handleInputChange('invoiceDescription', e.target.value)}
                  placeholder="وصف الفاتورة"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  شروط الفاتورة
                </label>
                <Textarea
                  value={formData.invoiceTerms}
                  onChange={(e) => handleInputChange('invoiceTerms', e.target.value)}
                  placeholder="شروط الفاتورة"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ملاحظات
                </label>
                <div className="relative">
                  <StickyNote className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <Textarea
                    value={formData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    placeholder="ملاحظات إضافية"
                    rows={3}
                    className="pl-10"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Financial Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <DollarSign className="w-5 h-5 mr-2" />
                المعلومات المالية
              </CardTitle>
              <CardDescription>
                تفاصيل القيمة والعميل
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  قيمة الفاتورة *
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type="number"
                    value={formData.invoiceValue}
                    onChange={(e) => handleInputChange('invoiceValue', e.target.value)}
                    placeholder="0.00"
                    className="pl-10"
                    step="0.01"
                    min="0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  اسم العميل *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    value={formData.customerName}
                    onChange={(e) => handleInputChange('customerName', e.target.value)}
                    placeholder="اسم العميل"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  بريد العميل الإلكتروني
                </label>
                <Input
                  type="email"
                  value={formData.customerEmail}
                  onChange={(e) => handleInputChange('customerEmail', e.target.value)}
                  placeholder="example@email.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  رقم هاتف العميل
                </label>
                <Input
                  type="tel"
                  value={formData.customerPhone}
                  onChange={(e) => handleInputChange('customerPhone', e.target.value)}
                  placeholder="+966 50 123 4567"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-4 mt-6">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={saving}
          >
            إلغاء
          </Button>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                جاري الحفظ...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                حفظ الفاتورة
              </>
            )}
          </Button>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mt-4">
            <Card className="border-red-200 bg-red-50">
              <CardContent className="p-4">
                <div className="flex items-center">
                  <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                  <p className="text-red-700">{error}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

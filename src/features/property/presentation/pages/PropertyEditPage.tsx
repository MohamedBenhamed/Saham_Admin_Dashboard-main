/**
 * PropertyEditPage Component
 * Page for editing an existing property
 */
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  Save, 
  AlertCircle,
  Loader2,
  Upload,
  X,
  MapPin,
  Home,
  User
} from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { propertyApi } from '../../data/api/propertyApi';
import { useAllCities } from '@/hooks/useAllCities';
import { useAllPropertyTypes } from '@/hooks/useAllPropertyTypes';

interface PropertyEditFormData {
  title: string;
  description: string;
  price: number;
  originalPrice: number;
  discount: number;
  bedrooms: number;
  bathrooms: number;
  area: number;
  parking: number;
  latitude: string;
  longitude: string;
  nearby: string;
  cityId: number;
  typePropertyId: number;
  userId: string;
  files: string[];
  imagesProperty: string[];
}

export const PropertyEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [property, setProperty] = useState<PropertyEditFormData | null>(null);
  
  // Get cities and property types for dropdowns
  const { cities = [], loading: citiesLoading } = useAllCities();
  const { propertyTypes = [], loading: propertyTypesLoading } = useAllPropertyTypes();

  // Form state
  const [formData, setFormData] = useState<PropertyEditFormData>({
    title: '',
    description: '',
    price: 0,
    originalPrice: 0,
    discount: 0,
    bedrooms: 0,
    bathrooms: 0,
    area: 0,
    parking: 0,
    latitude: '',
    longitude: '',
    nearby: '',
    cityId: 0,
    typePropertyId: 0,
    userId: '',
    files: [],
    imagesProperty: []
  });

  // Load property data
  useEffect(() => {
    const fetchProperty = async () => {
      if (!id) {
        setError('Property ID is required');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        const propertyData = await propertyApi.getPropertyById(id);
        console.log('Property data for editing:', propertyData);
        
        // Map the property data to our form structure
        const mappedData: PropertyEditFormData = {
          title: propertyData.title || '',
          description: propertyData.description || '',
          price: propertyData.price || 0,
          originalPrice: propertyData.originalPrice || 0,
          discount: propertyData.discount || 0,
          bedrooms: propertyData.bedrooms || 0,
          bathrooms: propertyData.bathrooms || 0,
          area: propertyData.area || 0,
          parking: propertyData.parking || 0,
          latitude: propertyData.latitude || '',
          longitude: propertyData.longitude || '',
          nearby: propertyData.nearby || '',
          cityId: propertyData.cityId || 0,
          typePropertyId: propertyData.typePropertyId || 0,
          userId: propertyData.userId || '',
          files: propertyData.files || [],
          imagesProperty: propertyData.imagesProperty || []
        };
        
        setProperty(propertyData);
        setFormData(mappedData);
      } catch (err) {
        console.error('Error fetching property:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch property');
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  const handleInputChange = (field: keyof PropertyEditFormData, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    if (!id) return;

    try {
      setSaving(true);
      setError(null);

      // Prepare the data for the API
      const updateData = {
        ...formData,
        // Convert string arrays back to the expected format
        files: formData.files,
        imagesProperty: formData.imagesProperty
      };

      console.log('Updating property with data:', updateData);
      
      await propertyApi.updatePropertyById(id, updateData);
      
      // Navigate back to properties list
      navigate('/admin/properties');
    } catch (err) {
      console.error('Error updating property:', err);
      setError(err instanceof Error ? err.message : 'Failed to update property');
    } finally {
      setSaving(false);
    }
  };

  const handleBack = () => {
    navigate('/admin/properties');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading property...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Error Loading Property
            </h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={handleBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Properties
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
              {t('back')}
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">تعديل العقار</h1>
              <p className="text-gray-600 mt-1">تحديث معلومات العقار</p>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Home className="w-5 h-5 mr-2" />
                المعلومات الأساسية
              </CardTitle>
              <CardDescription>
                تحديث التفاصيل الأساسية للعقار
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  العنوان *
                </label>
                <Input
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="عنوان العقار"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الوصف
                </label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="وصف العقار"
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    السعر *
                  </label>
                  <Input
                    type="number"
                    value={formData.price}
                    onChange={(e) => handleInputChange('price', Number(e.target.value))}
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    السعر الأصلي
                  </label>
                  <Input
                    type="number"
                    value={formData.originalPrice}
                    onChange={(e) => handleInputChange('originalPrice', Number(e.target.value))}
                    placeholder="0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الخصم (%)
                </label>
                <Input
                  type="number"
                  value={formData.discount}
                  onChange={(e) => handleInputChange('discount', Number(e.target.value))}
                  placeholder="0"
                />
              </div>
            </CardContent>
          </Card>

          {/* Property Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPin className="w-5 h-5 mr-2" />
                تفاصيل العقار
              </CardTitle>
              <CardDescription>
                تحديث مواصفات العقار
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    غرف النوم
                  </label>
                  <Input
                    type="number"
                    value={formData.bedrooms}
                    onChange={(e) => handleInputChange('bedrooms', Number(e.target.value))}
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    دورات المياه
                  </label>
                  <Input
                    type="number"
                    value={formData.bathrooms}
                    onChange={(e) => handleInputChange('bathrooms', Number(e.target.value))}
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    المساحة (قدم مربع)
                  </label>
                  <Input
                    type="number"
                    value={formData.area}
                    onChange={(e) => handleInputChange('area', Number(e.target.value))}
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    أماكن الوقوف
                  </label>
                  <Input
                    type="number"
                    value={formData.parking}
                    onChange={(e) => handleInputChange('parking', Number(e.target.value))}
                    placeholder="0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  المرافق القريبة
                </label>
                <Input
                  value={formData.nearby}
                  onChange={(e) => handleInputChange('nearby', e.target.value)}
                  placeholder="مدارس، مستشفيات، مراكز تسوق..."
                />
              </div>
            </CardContent>
          </Card>

          {/* Location Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPin className="w-5 h-5 mr-2" />
                الموقع
              </CardTitle>
              <CardDescription>
                تحديث تفاصيل موقع العقار
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  المدينة *
                </label>
                <select
                  value={formData.cityId}
                  onChange={(e) => handleInputChange('cityId', Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={citiesLoading}
                >
                  <option value={0}>اختر المدينة</option>
                  {cities && cities.length > 0 ? cities.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.name}
                    </option>
                  )) : (
                    <option disabled>جاري تحميل المدن...</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  نوع العقار *
                </label>
                <select
                  value={formData.typePropertyId}
                  onChange={(e) => handleInputChange('typePropertyId', Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={propertyTypesLoading}
                >
                  <option value={0}>اختر نوع العقار</option>
                  {propertyTypes && propertyTypes.length > 0 ? propertyTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  )) : (
                    <option disabled>جاري تحميل أنواع العقارات...</option>
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    خط العرض
                  </label>
                  <Input
                    value={formData.latitude}
                    onChange={(e) => handleInputChange('latitude', e.target.value)}
                    placeholder="0.000000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    خط الطول
                  </label>
                  <Input
                    value={formData.longitude}
                    onChange={(e) => handleInputChange('longitude', e.target.value)}
                    placeholder="0.000000"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* User Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="w-5 h-5 mr-2" />
                معلومات المستخدم
              </CardTitle>
              <CardDescription>
                تفاصيل مالك العقار
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  معرف المستخدم
                </label>
                <Input
                  value={formData.userId}
                  onChange={(e) => handleInputChange('userId', e.target.value)}
                  placeholder="معرف المستخدم"
                  disabled={true}
                  className="bg-gray-100 cursor-not-allowed"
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
                حفظ التغييرات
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

/**
 * EditPropertyType Page Component
 * Page for editing an existing property type
 */
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  Save, 
  AlertCircle,
  Loader2,
  Home
} from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { toast } from 'sonner';

interface PropertyTypeEditFormData {
  name: string;
}

export const EditPropertyType: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [propertyType, setPropertyType] = useState<any>(null);
  
  // Form state
  const [formData, setFormData] = useState<PropertyTypeEditFormData>({
    name: ''
  });

  // Load property type data
  useEffect(() => {
    const fetchPropertyType = async () => {
      if (!id) {
        setError('Property Type ID is required');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        console.log('Fetching property type with ID:', id);
        
        const response = await fetch(`http://161.97.100.109:7001/api/TypeProperty/getTypePropertyById/${id}`, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const propertyTypeData = await response.json();
        console.log('Property type data for editing:', propertyTypeData);
        
        // Map the property type data to our form structure
        const mappedData: PropertyTypeEditFormData = {
          name: propertyTypeData.name || ''
        };
        
        setPropertyType(propertyTypeData);
        setFormData(mappedData);
      } catch (err) {
        console.error('Error fetching property type:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch property type');
        toast.error('Failed to fetch property type', {
          description: 'Please try again later.',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchPropertyType();
  }, [id]);

  const handleInputChange = (field: keyof PropertyTypeEditFormData, value: string) => {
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
        name: formData.name
      };

      console.log('Updating property type with data:', updateData);
      
      const response = await fetch(`http://161.97.100.109:7001/api/TypeProperty/updateTypePropertyById/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('Property type updated successfully:', result);
      
      toast.success('Property type updated successfully', {
        description: 'The property type has been updated.',
      });
      
      // Navigate back to property types list
      navigate('/admin/settings/property-types');
    } catch (err) {
      console.error('Error updating property type:', err);
      setError(err instanceof Error ? err.message : 'Failed to update property type');
      toast.error('Failed to update property type', {
        description: 'Please try again later.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleBack = () => {
    navigate('/admin/settings/property-types');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading property type...</p>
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
              Error Loading Property Type
            </h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={handleBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Property Types
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto p-6">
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
              <h1 className="text-3xl font-bold text-gray-900">تعديل نوع العقار</h1>
              <p className="text-gray-600 mt-1">تحديث معلومات نوع العقار</p>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Home className="w-5 h-5 mr-2" />
              معلومات نوع العقار
            </CardTitle>
            <CardDescription>
              تحديث تفاصيل نوع العقار
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                اسم نوع العقار *
              </label>
              <Input
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="اسم نوع العقار"
              />
            </div>
          </CardContent>
        </Card>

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

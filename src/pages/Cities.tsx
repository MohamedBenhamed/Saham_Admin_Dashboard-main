/**
 * Cities Page Component
 * Displays and manages cities data
 */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  MapPin, 
  Plus, 
  Search, 
  Edit, 
  Trash2,
  AlertTriangle
} from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from '@/hooks/useTranslation';

interface City {
  id: number;
  name: string;
  country: string | null;
  countryId: number;
}

export const Cities: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredCities, setFilteredCities] = useState<City[]>([]);
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; city: City | null }>({
    show: false,
    city: null
  });

  // Fetch cities data
  useEffect(() => {
    const fetchCities = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log('Fetching cities...');
        
        const response = await fetch('http://161.97.100.109:7001/api/City/getAllCities', {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('Cities data received:', data);
        
        setCities(data);
        setFilteredCities(data);
      } catch (err) {
        console.error('Error fetching cities:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch cities');
        toast.error('Failed to fetch cities', {
          description: 'Please try again later.',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchCities();
  }, []);

  // Filter cities based on search term
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredCities(cities);
    } else {
      const filtered = cities.filter(city =>
        city.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (city.country && city.country.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      setFilteredCities(filtered);
    }
  }, [searchTerm, cities]);

  const handleAddCity = () => {
    console.log('Add city clicked');
    // Navigate to add city page
    navigate('/admin/settings/cities/add');
  };

  const handleEditCity = (city: City) => {
    console.log('Edit city:', city);
    // Navigate to edit city page
    navigate(`/admin/settings/cities/edit/${city.id}`);
  };

  const handleDeleteCity = (city: City) => {
    console.log('Delete city:', city);
    setDeleteConfirm({ show: true, city });
  };

  const confirmDelete = async () => {
    if (deleteConfirm.city) {
      try {
        console.log('Deleting city:', deleteConfirm.city);
        
        const response = await fetch(`http://161.97.100.109:7001/api/City/isDeletedCitiesById/${deleteConfirm.city.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify({
            isDeleted: 1
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        console.log('City deleted successfully');
        toast.success(`تم حذف المدينة "${deleteConfirm.city.name}" بنجاح`);
        
        // Remove the city from the local state
        setCities(prevCities => prevCities.filter(city => city.id !== deleteConfirm.city!.id));
        setFilteredCities(prevFiltered => prevFiltered.filter(city => city.id !== deleteConfirm.city!.id));
        
        setDeleteConfirm({ show: false, city: null });
      } catch (err) {
        console.error('Error deleting city:', err);
        toast.error('فشل في حذف المدينة', {
          description: 'يرجى المحاولة مرة أخرى لاحقاً.',
        });
        setDeleteConfirm({ show: false, city: null });
      }
    }
  };

  const cancelDelete = () => {
    setDeleteConfirm({ show: false, city: null });
  };

  const getCountryName = (countryId: number): string => {
    // Map country IDs to names (you can expand this based on your needs)
    const countryMap: Record<number, string> = {
      1: 'Libya',
      2: 'Egypt',
      3: 'Tunisia',
      4: 'Algeria',
      5: 'Morocco',
    };
    return countryMap[countryId] || `Country ${countryId}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading cities...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Error: {error}</p>
          <Button onClick={() => window.location.reload()} variant="outline">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{t('cities')}</h1>
          <p className="text-gray-600 mt-1">{t('manageCitiesInfo')}</p>
        </div>
        <div className="flex space-x-3">
          <Button onClick={handleAddCity}>
            <Plus className="w-4 h-4 mr-2" />
            {t('addCity')}
          </Button>
        </div>
      </div>


      {/* Filters and Search */}
      <Card className="transition-all duration-500 ease-out hover:shadow-2xl hover:shadow-blue-300/60 hover:scale-105 hover:-translate-y-1 border border-blue-200/50 bg-gradient-to-br from-white to-blue-50/30 hover:from-blue-50/50 hover:to-blue-100/40">
        <CardHeader>
          <CardTitle className="transition-colors duration-300 hover:text-blue-700">{t('citiesManagement')}</CardTitle>
          <CardDescription className="transition-colors duration-300 hover:text-blue-600">{t('searchCitiesPlaceholder')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder={t('searchCitiesPlaceholder')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>

          {/* Cities Table */}
          <div className="border border-gray-200 rounded-large overflow-hidden">
            {loading ? (
              <div className="p-8 text-center">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">Loading cities...</p>
              </div>
            ) : error ? (
              <div className="p-8 text-center">
                <p className="text-red-600">Error: {error}</p>
                <Button 
                  onClick={() => window.location.reload()} 
                  className="mt-4"
                  variant="outline"
                >
                  Try Again
                </Button>
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">{t('cityName')}</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">{t('actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCities.map((city) => (
                    <tr key={city.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center">
                          <MapPin className="w-4 h-4 text-gray-400 mr-2" />
                          <span className="font-medium text-gray-900">{city.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditCity(city)}
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteCity(city)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      {deleteConfirm.show && deleteConfirm.city && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardContent className="p-6">
              <div className="flex items-center mb-4">
                <AlertTriangle className="w-8 h-8 text-red-500 mr-3" />
                <h3 className="text-lg font-semibold text-gray-900">
                  تأكيد الحذف
                </h3>
              </div>
              
              <p className="text-gray-600 mb-6">
                هل أنت متأكد من أنك تريد حذف المدينة <strong>"{deleteConfirm.city.name}"</strong>؟
              </p>
              
              <div className="flex justify-end space-x-3">
                <Button
                  variant="outline"
                  onClick={cancelDelete}
                  className="text-gray-600 hover:text-gray-700"
                >
                  لا
                </Button>
                <Button
                  onClick={confirmDelete}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  نعم، احذف
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

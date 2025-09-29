/**
 * PropertyCard Component
 * Displays individual property information in a card format
 */
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  MapPin, 
  Bed, 
  Bath, 
  Square, 
  Eye, 
  Calendar,
  User,
  Edit,
  StopCircle,
  PlayCircle,
  AlertTriangle
} from 'lucide-react';
import { Property } from '@/features/property/domain/entities/Property';
import { useCityName } from '@/hooks/useCity';
import { usePropertyTypeName } from '@/hooks/usePropertyType';
import { useRTL } from '@/hooks/useRTL';
import { useTranslation } from '@/hooks/useTranslation';
import { toast } from 'sonner';

interface PropertyCardProps {
  property: Property | null;
  onView?: (property: Property) => void;
  onEdit?: (property: Property) => void;
  onDelete?: (property: Property) => void;
  showActions?: boolean;
  className?: string;
  viewMode?: 'grid' | 'list';
}

/**
 * PropertyCard Component
 * @param {Object} props - Component props
 * @param {Object} props.property - Property entity
 * @param {Function} props.onView - Callback for view action
 * @param {Function} props.onEdit - Callback for edit action
 * @param {Function} props.onDelete - Callback for delete action
 * @param {boolean} props.showActions - Whether to show action buttons
 * @param {string} props.className - Additional CSS classes
 */
export const PropertyCard: React.FC<PropertyCardProps> = ({ 
  property, 
  onView, 
  onEdit, 
  onDelete, 
  showActions = true,
  className = '',
  viewMode = 'grid'
}) => {
  const { t } = useTranslation();
  const [isUpdating, setIsUpdating] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  
  // Get city name by ID
  const { cityName, loading: cityLoading } = useCityName(property?.cityId);
  
  // Get property type name by ID
  const { propertyTypeName, loading: propertyTypeLoading } = usePropertyTypeName(property?.typePropertyId);
  
  // Get RTL utilities
  const { getMargin } = useRTL();
  
  if (!property) {
    return (
      <Card className={`admin-card admin-card-hover transition-all duration-500 ease-out hover:shadow-2xl hover:shadow-blue-300/60 hover:scale-105 hover:-translate-y-1 border border-blue-200/50 bg-gradient-to-br from-white to-blue-50/30 hover:from-blue-50/50 hover:to-blue-100/40 ${className}`}>
        <CardContent className="p-6">
          <div className="text-center text-gray-500">
            No property data available
          </div>
        </CardContent>
      </Card>
    );
  }

  const handleView = () => {
    if (onView) onView(property);
  };

  const handleEdit = () => {
    if (onEdit) onEdit(property);
  };

  const handleDelete = () => {
    if (!property) return;
    setShowConfirmDialog(true);
  };

  const confirmStatusUpdate = async () => {
    if (!property) return;
    
    try {
      setIsUpdating(true);
      setShowConfirmDialog(false);
      
      let response;
      let successMessage;
      
      if (property.status === "1") {
        // Delete action for status 1
        console.log('Deleting property:', property.id);
        
        response = await fetch(`http://161.97.100.109:7001/api/Property/IsDeletedPropertyById/${property.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify({
            isDeleted: 1
          }),
        });
        
        successMessage = `تم حذف العقار "${property.title}" بنجاح`;
        
      } else if (property.status === "2") {
        // Stop action for status 2
        console.log('Stopping property:', property.id);
        
        response = await fetch(`http://161.97.100.109:7001/api/Property/updateStatePropertyById/${property.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify({
            status: "0"
          }),
        });
        
        successMessage = `تم إيقاف العقار "${property.title}" بنجاح`;
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('Property action completed successfully:', result);
      
      toast.success(successMessage);
      
      // Call the onDelete callback to refresh the parent component
      if (onDelete) onDelete(property);
      
    } catch (err) {
      console.error('Error performing property action:', err);
      toast.error('فشل في تنفيذ العملية', {
        description: 'يرجى المحاولة مرة أخرى لاحقاً.',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const cancelStatusUpdate = () => {
    setShowConfirmDialog(false);
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'available':
      case 'active':
        return 'bg-success text-white';
      case 'pending':
        return 'bg-warning text-white';
      case 'sold':
      case 'rented':
        return 'bg-gray-500 text-white';
      case 'inactive':
        return 'bg-error text-white';
      default:
        return 'bg-gray-400 text-white';
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return 'N/A';
    }
  };

  // Render list view
  if (viewMode === 'list') {
    return (
      <Card className={`admin-card admin-card-hover transition-all duration-500 ease-out hover:shadow-2xl hover:shadow-blue-300/60 hover:scale-105 hover:-translate-y-1 border border-blue-200/50 bg-gradient-to-br from-white to-blue-50/30 hover:from-blue-50/50 hover:to-blue-100/40 ${className}`}>
        <CardContent className="p-0">
          <div className="flex">
            {/* Property Image */}
            <div className="relative w-48 h-32 bg-gray-200 flex-shrink-0">
              {property.getPrimaryImage() ? (
                <img
                  src={property.getPrimaryImage() || ''}
                  alt={property.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const nextSibling = target.nextSibling as HTMLElement;
                    if (nextSibling) {
                      nextSibling.style.display = 'flex';
                    }
                  }}
                />
              ) : null}
              <div 
                className="absolute inset-0 bg-gray-300 flex items-center justify-center text-gray-500"
                style={{ display: property.getPrimaryImage() ? 'none' : 'flex' }}
              >
                <Square className="w-8 h-8" />
              </div>
              
              {/* Status Badge */}
              <div className="absolute top-2 left-2">
                <Badge className={getStatusColor(property.status)}>
                  {property.status || 'Unknown'}
                </Badge>
              </div>
            </div>

            {/* Property Details */}
            <div className="flex-1 p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-gray-900 truncate">
                    {property.title || 'Untitled Property'}
                  </h3>
                  <div className="flex items-center mt-1 text-sm text-gray-600">
                    <MapPin className={`w-4 h-4 ${getMargin('mr-1', 'ml-1')} flex-shrink-0`} />
                    <span className="truncate">
                      {cityLoading ? (
                        <span className="text-gray-400">Loading city...</span>
                      ) : (
                        cityName || property.location || 'Location not specified'
                      )}
                    </span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0 ml-4">
                  <div className="text-xl font-bold text-primary">
                    {property.getFormattedPrice()}
                  </div>
                </div>
              </div>

              {/* Property Details Row */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <div className="flex items-center">
                    <Bed className={`w-4 h-4 ${getMargin('mr-1', 'ml-1')}`} />
                    <span>{property.bedrooms || 0} {t('bed')}</span>
                  </div>
                  <div className="flex items-center">
                    <Bath className={`w-4 h-4 ${getMargin('mr-1', 'ml-1')}`} />
                    <span>{property.bathrooms || 0} {t('bath')}</span>
                  </div>
                </div>
                <Badge variant="outline" className="text-xs">
                  {propertyTypeLoading ? (
                    <span className="text-gray-400">Loading...</span>
                  ) : (
                    propertyTypeName || property.propertyType || 'Unknown Type'
                  )}
                </Badge>
              </div>

              {/* Property Info and Actions */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4 text-xs text-gray-500">
                  {property.owner && (
                    <div className="flex items-center">
                      <User className={`w-3 h-3 ${getMargin('mr-1', 'ml-1')}`} />
                      <span>Owner: {property.owner}</span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                {showActions && (
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleView}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    {onEdit && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleEdit}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    )}
                    {onDelete && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleDelete}
                        disabled={isUpdating}
                        className={property.status === "0" 
                          ? "text-green-600 hover:text-green-700 hover:bg-green-50" 
                          : "text-red-600 hover:text-red-700 hover:bg-red-50"
                        }
                      >
                        {isUpdating ? (
                          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        ) : property.status === "0" ? (
                          <PlayCircle className="w-4 h-4" />
                        ) : property.status === "1" ? (
                          "حذف العقار"
                        ) : property.status === "2" ? (
                          "إيقاف العقار"
                        ) : (
                          "إيقاف العقار"
                        )}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Render grid view (default)
  return (
    <>
    <Card className={`admin-card admin-card-hover w-full max-w-sm mx-auto ${className}`}>
      {/* Property Image */}
      <div className="relative h-48 bg-gray-200 rounded-t-lg overflow-hidden">
        {property.getPrimaryImage() ? (
          <img
            src={property.getPrimaryImage() || ''}
            alt={property.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              const nextSibling = target.nextSibling as HTMLElement;
              if (nextSibling) {
                nextSibling.style.display = 'flex';
              }
            }}
          />
        ) : null}
        <div 
          className="absolute inset-0 bg-gray-300 flex items-center justify-center text-gray-500"
          style={{ display: property.getPrimaryImage() ? 'none' : 'flex' }}
        >
          <Square className="w-12 h-12" />
        </div>
        
        {/* Status Badge removed */}

        {/* Action Buttons removed */}
      </div>

      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <CardTitle 
              className="text-lg font-semibold text-gray-900 truncate"
              title={property.title || 'Untitled Property'}
            >
              {property.title || 'Untitled Property'}
            </CardTitle>
            <CardDescription className="flex items-center mt-1 text-sm text-gray-600 truncate">
              <MapPin className={`w-4 h-4 ${getMargin('mr-1', 'ml-1')} flex-shrink-0`} />
              <span className="truncate" title={cityName || property.location || 'Location not specified'}>
                {cityLoading ? (
                  <span className="text-gray-400">Loading city...</span>
                ) : (
                  cityName || property.location || 'Location not specified'
                )}
              </span>
            </CardDescription>
          </div>
          <div className="text-right flex-shrink-0">
            <div className="text-xl font-bold text-primary whitespace-nowrap">
              {property.getFormattedPrice()}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {/* Property Details */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="flex items-center text-sm text-gray-600 min-w-0">
            <Bed className={`w-4 h-4 ${getMargin('mr-1', 'ml-1')} flex-shrink-0`} />
            <span className="truncate">{property.bedrooms || 0} {t('bed')}</span>
          </div>
          <div className="flex items-center text-sm text-gray-600 min-w-0">
            <Bath className={`w-4 h-4 ${getMargin('mr-1', 'ml-1')} flex-shrink-0`} />
            <span className="truncate">{property.bathrooms || 0} {t('bath')}</span>
          </div>
        </div>
        
        {/* Area and Property Type */}
        <div className="flex items-center justify-between mb-4">
          <Badge variant="outline" className="text-xs">
            {propertyTypeLoading ? (
              <span className="text-gray-400">Loading...</span>
            ) : (
              propertyTypeName || property.propertyType || 'Unknown Type'
            )}
          </Badge>
        </div>

        {/* Property Info */}
        <div className="space-y-2 mb-4 text-xs text-gray-500">
          {property.owner && (
            <div className="flex items-center">
              <User className={`w-3 h-3 ${getMargin('mr-1', 'ml-1')}`} />
              <span>Owner: {property.owner}</span>
            </div>
          )}
        </div>

        {/* Features */}
        {property.features && property.features.length > 0 && (
          <div className="mb-4">
            <div className="text-xs font-medium text-gray-700 mb-2">Features:</div>
            <div className="flex flex-wrap gap-1">
              {property.features.slice(0, 3).map((feature: string, index: number) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {feature}
                </Badge>
              ))}
              {property.features.length > 3 && (
                <Badge variant="secondary" className="text-xs">
                  +{property.features.length - 3} more
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        {showActions && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-shrink-0"
              onClick={handleView}
            >
              <Eye className="w-4 h-4" />
            </Button>
            {onEdit && (
              <Button
                variant="outline"
                size="sm"
                className="flex-shrink-0"
                onClick={handleEdit}
              >
                <Edit className="w-4 h-4" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="outline"
                size="sm"
                className={`flex-shrink-0 ${property.status === "0" 
                  ? "text-green-600 hover:text-green-700 hover:bg-green-50" 
                  : "text-red-600 hover:text-red-700 hover:bg-red-50"
                }`}
                onClick={handleDelete}
                disabled={isUpdating}
              >
                {isUpdating ? (
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : property.status === "0" ? (
                  <PlayCircle className="w-4 h-4" />
                ) : property.status === "1" ? (
                  "حذف العقار"
                ) : property.status === "2" ? (
                  "إيقاف العقار"
                ) : (
                  "إيقاف العقار"
                )}
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>

    {/* Confirmation Dialog */}
    {showConfirmDialog && (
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
              هل أنت متأكد من أنك تريد {property.status === "1" ? "حذف" : "إيقاف"} العقار <strong>"{property.title}"</strong>؟
            </p>
            
            <div className="flex justify-end space-x-3">
              <Button
                variant="outline"
                onClick={cancelStatusUpdate}
                className="text-gray-600 hover:text-gray-700"
              >
                لا
              </Button>
              <Button
                onClick={confirmStatusUpdate}
                className={property.status === "0" 
                  ? "bg-red-600 hover:bg-red-700 text-white" 
                  : "bg-green-600 hover:bg-green-700 text-white"
                }
              >
                نعم
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )}
    </>
  );
};

/**
 * PropertyCardSkeleton Component
 * Loading skeleton for PropertyCard
 */
export const PropertyCardSkeleton = ({ className = '', viewMode = 'grid' }) => {
  // Render list view skeleton
  if (viewMode === 'list') {
    return (
      <Card className={`admin-card ${className}`}>
        <CardContent className="p-0">
          <div className="flex">
            {/* Image Skeleton */}
            <div className="w-48 h-32 bg-gray-200 flex-shrink-0 animate-pulse" />
            
            {/* Content Skeleton */}
            <div className="flex-1 p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1 min-w-0">
                  <div className="h-5 bg-gray-200 rounded animate-pulse mb-2" />
                  <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
                </div>
                <div className="h-6 bg-gray-200 rounded animate-pulse w-20 flex-shrink-0 ml-4" />
              </div>
              
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-4">
                  <div className="h-4 bg-gray-200 rounded animate-pulse w-12" />
                  <div className="h-4 bg-gray-200 rounded animate-pulse w-12" />
                  <div className="h-4 bg-gray-200 rounded animate-pulse w-16" />
                </div>
                <div className="h-5 bg-gray-200 rounded animate-pulse w-20" />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="h-3 bg-gray-200 rounded animate-pulse w-20" />
                  <div className="h-3 bg-gray-200 rounded animate-pulse w-24" />
                </div>
                <div className="flex items-center space-x-2">
                  <div className="h-8 bg-gray-200 rounded animate-pulse w-16" />
                  <div className="h-8 bg-gray-200 rounded animate-pulse w-12" />
                  <div className="h-8 bg-gray-200 rounded animate-pulse w-16" />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Render grid view skeleton (default)
  return (
    <Card className={`admin-card w-full max-w-sm mx-auto ${className}`}>
      {/* Image Skeleton */}
      <div className="h-48 bg-gray-200 rounded-t-lg animate-pulse" />
      
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="h-5 bg-gray-200 rounded animate-pulse mb-2" />
            <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
          </div>
          <div className="h-6 bg-gray-200 rounded animate-pulse w-20 flex-shrink-0" />
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {/* Details Skeleton */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-4 bg-gray-200 rounded animate-pulse" />
          ))}
        </div>
        
        {/* Area and Property Type Skeleton */}
        <div className="flex items-center justify-between mb-4">
          <div className="h-4 bg-gray-200 rounded animate-pulse w-16" />
          <div className="h-5 bg-gray-200 rounded animate-pulse w-20" />
        </div>

        {/* Button Skeleton */}
        <div className="flex gap-2">
          <div className="flex-1 h-8 bg-gray-200 rounded animate-pulse" />
          <div className="h-8 bg-gray-200 rounded animate-pulse w-16" />
        </div>
      </CardContent>
    </Card>
  );
};

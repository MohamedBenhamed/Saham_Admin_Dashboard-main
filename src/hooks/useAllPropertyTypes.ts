/**
 * useAllPropertyTypes Hook
 * React hook for fetching all property types data
 */
import { useState, useEffect } from 'react';

interface PropertyType {
  id: number;
  name: string;
  description?: string;
}

/**
 * Hook to fetch all property types
 * @returns Object with propertyTypes array, loading state, and error state
 */
export const useAllPropertyTypes = () => {
  const [propertyTypes, setPropertyTypes] = useState<PropertyType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPropertyTypes = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log('Fetching all property types...');
        
        const response = await fetch('http://161.97.100.109:7001/api/TypeProperty/getAllTypeProperty', {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('Property types data received:', data);
        
        setPropertyTypes(data);
      } catch (err) {
        console.error('Error fetching property types:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch property types');
        setPropertyTypes([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPropertyTypes();
  }, []);

  return { propertyTypes, loading, error };
};

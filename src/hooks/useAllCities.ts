/**
 * useAllCities Hook
 * React hook for fetching all cities data
 */
import { useState, useEffect } from 'react';

interface City {
  id: number;
  name: string;
  country: string | null;
  countryId: number;
}

/**
 * Hook to fetch all cities
 * @returns Object with cities array, loading state, and error state
 */
export const useAllCities = () => {
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCities = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log('Fetching all cities...');
        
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
      } catch (err) {
        console.error('Error fetching cities:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch cities');
        setCities([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCities();
  }, []);

  return { cities, loading, error };
};

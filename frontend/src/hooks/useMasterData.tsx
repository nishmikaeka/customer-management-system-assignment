import { useState, useEffect } from 'react';
import { masterApi } from '../services/api';
import type { Country, City } from '../types/customer';

export function useMasterData() {
  const [countries, setCountries] = useState<Country[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    masterApi.getAll()
      .then((res) => {
        const { countries, cities } = res.data;
        console.log('Master data loaded:', { countries: countries.length, cities: cities.length });
        setCountries(countries);
        setCities(cities);
      })
      .catch((err) => {
        console.error('Failed to fetch master data:', err);
      })
      .finally(() => setLoading(false));
  }, []);

  const getCitiesForCountry = (countryId: number) =>
    cities.filter((c) => c.countryId === countryId);

  return { countries, cities, loading, getCitiesForCountry };
}

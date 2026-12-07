import { useState, useEffect, useCallback } from 'react';
import { dashboardService } from '../services/dashboardService.js';

export function useDashboardController() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [periodType, setPeriodType] = useState('30j'); // '7j' | '30j' | 'saison' | 'personnalise'
  const [customDebut, setCustomDebut] = useState('');
  const [customFin, setCustomFin] = useState('');

  const calculatePeriod = useCallback((type) => {
    const today = new Date();
    const fin = today.toISOString().split('T')[0];
    let debut;

    switch (type) {
      case '7j':
        const date7 = new Date(today);
        date7.setDate(date7.getDate() - 7);
        debut = date7.toISOString().split('T')[0];
        break;
      case '30j':
        const date30 = new Date(today);
        date30.setDate(date30.getDate() - 30);
        debut = date30.toISOString().split('T')[0];
        break;
      case 'saison':
        // Olive season typically Oct-Feb
        const year = today.getMonth() < 6 ? today.getFullYear() - 1 : today.getFullYear();
        debut = `${year}-10-01`;
        const finYear = year + 1;
        return { debut, fin: `${finYear}-02-28` };
      case 'personnalise':
        return { debut: customDebut, fin: customFin };
      default:
        return { debut: null, fin: null };
    }

    return { debut, fin };
  }, [customDebut, customFin]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { debut, fin } = calculatePeriod(periodType);
      const data = await dashboardService.getDashboard(debut, fin);
      setDashboard(data);
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement du tableau de bord');
    } finally {
      setLoading(false);
    }
  }, [periodType, calculatePeriod]);

  useEffect(() => {
    load();
  }, [load]);

  return {
    dashboard,
    loading,
    error,
    periodType,
    setPeriodType,
    customDebut,
    setCustomDebut,
    customFin,
    setCustomFin,
    reload: load
  };
}

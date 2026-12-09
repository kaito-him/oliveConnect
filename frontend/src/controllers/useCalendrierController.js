import { useState, useEffect, useCallback } from 'react';
import { calendrierService } from '../services/calendrierService.js';

export function useCalendrierController() {
  const [calendrier, setCalendrier] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Period controls
  const [periodType, setPeriodType] = useState('semaine'); // 'semaine' | 'mois'
  const [currentDate, setCurrentDate] = useState(new Date());
  const [typeFilter, setTypeFilter] = useState('');
  const [showDisponibilites, setShowDisponibilites] = useState(false);
  const [selectedTournee, setSelectedTournee] = useState(null);

  const calculatePeriod = useCallback((date, type) => {
    const d = new Date(date);
    
    if (type === 'semaine') {
      // Start of week (Monday)
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      const debut = new Date(d.setDate(diff));
      const fin = new Date(debut);
      fin.setDate(debut.getDate() + 6);
      
      return {
        debut: debut.toISOString().split('T')[0],
        fin: fin.toISOString().split('T')[0]
      };
    } else {
      // Month
      const debut = new Date(d.getFullYear(), d.getMonth(), 1);
      const fin = new Date(d.getFullYear(), d.getMonth() + 1, 0);
      
      return {
        debut: debut.toISOString().split('T')[0],
        fin: fin.toISOString().split('T')[0]
      };
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { debut, fin } = calculatePeriod(currentDate, periodType);
      const data = await calendrierService.getCalendrier(debut, fin, typeFilter || null);
      setCalendrier(data);
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement du calendrier');
    } finally {
      setLoading(false);
    }
  }, [currentDate, periodType, typeFilter, calculatePeriod]);

  useEffect(() => {
    load();
  }, [load]);

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const goToPrevious = () => {
    const d = new Date(currentDate);
    if (periodType === 'semaine') {
      d.setDate(d.getDate() - 7);
    } else {
      d.setMonth(d.getMonth() - 1);
    }
    setCurrentDate(d);
  };

  const goToNext = () => {
    const d = new Date(currentDate);
    if (periodType === 'semaine') {
      d.setDate(d.getDate() + 7);
    } else {
      d.setMonth(d.getMonth() + 1);
    }
    setCurrentDate(d);
  };

  return {
    calendrier,
    loading,
    error,
    periodType,
    setPeriodType,
    typeFilter,
    setTypeFilter,
    showDisponibilites,
    setShowDisponibilites,
    selectedTournee,
    setSelectedTournee,
    goToToday,
    goToPrevious,
    goToNext,
    reload: load
  };
}

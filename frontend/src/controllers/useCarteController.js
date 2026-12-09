import { useState, useEffect, useCallback } from 'react';
import { carteService } from '../services/carteService.js';
import { tokenStore } from '../services/tokenStore.js';

export function useCarteController() {
  const [vergers, setVergers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filters
  const [filterMaturite, setFilterMaturite] = useState('');
  const [filterVariete, setFilterVariete] = useState('');
  const [filterStatut, setFilterStatut] = useState('');
  const [filterMesVergers, setFilterMesVergers] = useState(false);
  
  const isLoggedIn = !!tokenStore.get();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await carteService.getVergers();
      setVergers(data);
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement de la carte');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filteredVergers = vergers.filter(v => {
    if (filterMaturite && v.maturite !== filterMaturite) return false;
    if (filterVariete && v.varieteNom !== filterVariete) return false;
    if (filterStatut && v.statutRecolte !== filterStatut) return false;
    if (filterMesVergers && !v.propre) return false;
    return true;
  });

  const varietes = [...new Set(vergers.map(v => v.varieteNom).filter(Boolean))].sort();
  const maturites = ['VERTE', 'EN_MATURATION', 'OPTIMALE', 'AVANCEE'];
  const statuts = ['AUCUNE', 'EN_ATTENTE', 'PLANIFIEE', 'EN_COURS', 'RECOLTEE'];

  return {
    vergers: filteredVergers,
    allVergers: vergers,
    loading,
    error,
    isLoggedIn,
    // Filters
    filterMaturite,
    setFilterMaturite,
    filterVariete,
    setFilterVariete,
    filterStatut,
    setFilterStatut,
    filterMesVergers,
    setFilterMesVergers,
    varietes,
    maturites,
    statuts,
    reload: load
  };
}

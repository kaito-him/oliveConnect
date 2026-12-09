import React, { useState, useMemo } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useCarteController } from '../../controllers/useCarteController.js';
import MapView from '../components/map/MapView.jsx';
import CarteFilters from '../components/carte/CarteFilters.jsx';
import CarteLegend from '../components/carte/CarteLegend.jsx';
import VergerPopup from '../components/carte/VergerPopup.jsx';
import { tokenStore } from '../../services/tokenStore.js';
import './CartePage.css';

const MATURITE_COLORS = {
  // Hex values from theme.css (Leaflet SVG attributes can't resolve var()). Keep in sync with CarteLegend.
  VERTE: '#9CB687',          // --c-secondary
  EN_MATURATION: '#F2F098',  // --c-accent (drawn with an --c-ink outline)
  OPTIMALE: '#4A5E38',       // --c-primary-deep
  AVANCEE: '#B3402F'         // --c-danger
};

function getStatutBorderStyle(statut) {
  switch (statut) {
    case 'AUCUNE':
      return { weight: 0 };
    case 'EN_ATTENTE':
      return { weight: 2, dashArray: '4,4' };
    case 'PLANIFIEE':
      return { weight: 2 };
    case 'EN_COURS':
      return { weight: 4, dashArray: '1,1' };
    case 'RECOLTEE':
      return { weight: 3 };
    default:
      return { weight: 2 };
  }
}

export default function CartePage() {
  const controller = useCarteController();
  const [selectedVerger, setSelectedVerger] = useState(null);
  const [showFilters, setShowFilters] = useState(true);

  const userRole = useMemo(() => {
    const token = tokenStore.get();
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.role;
    } catch {
      return null;
    }
  }, []);

  const isFarmer = userRole === 'AGRICULTEUR';
  const isDetail = controller.isLoggedIn;

  const markers = useMemo(() => {
    return controller.vergers.map(v => {
      const color = MATURITE_COLORS[v.maturite] || MATURITE_COLORS.VERTE;
      const borderStyle = getStatutBorderStyle(v.statutRecolte);
      
      return {
        id: v.id,
        lat: v.latitude,
        lng: v.longitude,
        color,
        label: v.nom || v.varieteNom,
        onClick: () => setSelectedVerger(v),
        ...borderStyle
      };
    });
  }, [controller.vergers]);

  if (controller.loading) {
    return (
      <div className="carte-page">
        <div className="carte-page__loading">Chargement de la carte...</div>
      </div>
    );
  }

  if (controller.error) {
    return (
      <div className="carte-page">
        <div className="carte-page__error">{controller.error}</div>
      </div>
    );
  }

  return (
    <div className="carte-page">
      <header className="carte-page__header">
        <h1 className="carte-page__title">Carte interactive</h1>
        <div className="carte-page__count">
          {controller.vergers.length} verger{controller.vergers.length !== 1 ? 's' : ''} affiché{controller.vergers.length !== 1 ? 's' : ''}
        </div>
      </header>

      <div className="carte-page__layout">
        <aside className={`carte-page__sidebar ${showFilters ? '' : 'carte-page__sidebar--hidden'}`}>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="carte-page__toggle"
            aria-label={showFilters ? 'Masquer les filtres' : 'Afficher les filtres'}
          >
            {showFilters ? <FiChevronLeft /> : <FiChevronRight />} Filtres
          </button>

          {showFilters && (
            <>
              <CarteFilters
                filterMaturite={controller.filterMaturite}
                setFilterMaturite={controller.setFilterMaturite}
                filterVariete={controller.filterVariete}
                setFilterVariete={controller.setFilterVariete}
                filterStatut={controller.filterStatut}
                setFilterStatut={controller.setFilterStatut}
                filterMesVergers={controller.filterMesVergers}
                setFilterMesVergers={controller.setFilterMesVergers}
                varietes={controller.varietes}
                maturites={controller.maturites}
                statuts={controller.statuts}
                isLoggedIn={controller.isLoggedIn}
                isFarmer={isFarmer}
              />
              <CarteLegend />
            </>
          )}
        </aside>

        <main className="carte-page__main">
          <MapView
            markers={markers}
            fitBounds={true}
            height="100%"
            frame
            ariaLabel="Carte des vergers"
          />
        </main>
      </div>

      {selectedVerger && (
        <VergerPopup
          verger={selectedVerger}
          onClose={() => setSelectedVerger(null)}
          isDetail={isDetail}
        />
      )}
    </div>
  );
}

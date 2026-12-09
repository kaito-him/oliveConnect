import React, { useMemo, useState } from 'react';

import { toNumber } from '../../../models/Verger.js';
import Button from '../ui/Button.jsx';
import MapView from './MapView.jsx';

const GEO_ERRORS = {
  1: "L'accès à votre position est refusé. Cliquez sur la carte pour placer le point.",
  2: 'Votre position est indisponible pour le moment. Cliquez sur la carte pour placer le point.',
  3: 'La recherche de votre position a pris trop de temps. Réessayez ou cliquez sur la carte.',
};

const round = (n) => Math.round(n * 1e6) / 1e6;

/**
 * Click on the map to place a point, or use "Ma position".
 * Controlled: `latitude`/`longitude` may be numbers or raw form strings.
 * @param {(lat: number, lng: number) => void} onChange
 */
export default function LocationPicker({ latitude, longitude, onChange }) {
  const [geoError, setGeoError] = useState('');
  const [locating, setLocating] = useState(false);

  const lat = toNumber(latitude);
  const lng = toNumber(longitude);
  const valid = Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;

  const markers = useMemo(() => (valid ? [{ lat, lng, label: 'Position du verger' }] : []), [valid, lat, lng]);
  const center = valid ? [lat, lng] : undefined;

  function handleMapClick(clickLat, clickLng) {
    setGeoError('');
    onChange(round(clickLat), round(clickLng));
  }

  function locateMe() {
    if (!('geolocation' in navigator)) {
      setGeoError("La géolocalisation n'est pas disponible sur cet appareil. Cliquez sur la carte pour placer le point.");
      return;
    }
    setGeoError('');
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        onChange(round(pos.coords.latitude), round(pos.coords.longitude));
      },
      (err) => {
        setLocating(false);
        setGeoError(GEO_ERRORS[err.code] || 'Impossible de déterminer votre position. Cliquez sur la carte.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  return (
    <div className="stack stack-sm">
      <MapView
        markers={markers}
        center={center}
        fitBounds={false}
        zoom={valid ? 13 : 9}
        height="260px"
        onClick={handleMapClick}
        ariaLabel="Carte : cliquez pour placer la position du verger"
      />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-3)', alignItems: 'center' }}>
        <Button type="button" variant="secondary" size="sm" loading={locating} onClick={locateMe}>
          Ma position
        </Button>
        <span className="field-hint">Cliquez sur la carte pour placer ou déplacer le point.</span>
      </div>
      <div aria-live="polite">
        {geoError && (
          <span className="field-error" role="alert">
            {geoError}
          </span>
        )}
      </div>
    </div>
  );
}

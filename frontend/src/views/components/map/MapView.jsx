import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const DEFAULT_CENTER = [34.74, 10.76]; // Sfax
const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">contributeurs OpenStreetMap</a>';

/**
 * Generic Leaflet map. Markers are L.circleMarker only: Leaflet's default marker images break under Vite.
 *
 * @param {{ id?: string, lat: number, lng: number, label?: string, color?: string, onClick?: () => void }[]} [markers]
 * @param {(lat: number, lng: number) => void} [onClick]  Map click handler.
 * @param {boolean} [fitBounds]  Fit the view to the markers whenever they change.
 * @param {[number, number]} [center]  Initial centre; the map follows it when it leaves the viewport.
 * @param {number} [zoom]
 * @param {string} [height]
 * @param {string} [ariaLabel]
 * @param {boolean} [frame]  Heavy ink frame (map page only).
 */
export default function MapView({
  markers = [],
  onClick,
  fitBounds = false,
  center,
  zoom = 9,
  height = '320px',
  ariaLabel = 'Carte',
  frame = false,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const onClickRef = useRef(onClick);
  onClickRef.current = onClick;

  // Create the map once.
  useEffect(() => {
    const map = L.map(containerRef.current, { center: center || DEFAULT_CENTER, zoom });
    L.tileLayer(TILES, { maxZoom: 19, attribution: ATTRIBUTION }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    map.on('click', (e) => {
      if (onClickRef.current) onClickRef.current(e.latlng.lat, e.latlng.lng);
    });
    mapRef.current = map;

    // The container may be laid out after mounting (modal, drawer): keep tiles in sync with its size.
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(containerRef.current);
    const timer = setTimeout(() => map.invalidateSize(), 0);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Redraw markers.
  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();
    const points = [];
    markers.forEach((m) => {
      if (!Number.isFinite(m.lat) || !Number.isFinite(m.lng)) return;
      
      const markerOptions = {
        radius: 9,
        weight: m.weight !== undefined ? m.weight : 2,
        color: '#1F2A18', // --c-ink outline
        fillColor: m.color || '#7B9268',
        fillOpacity: 0.9,
      };
      
      if (m.dashArray) {
        markerOptions.dashArray = m.dashArray;
      }
      
      const marker = L.circleMarker([m.lat, m.lng], markerOptions).addTo(layer);
      if (m.label) marker.bindTooltip(m.label);
      if (m.onClick) marker.on('click', m.onClick);
      points.push([m.lat, m.lng]);
    });
    if (fitBounds && points.length === 1) {
      map.setView(points[0], 14);
    } else if (fitBounds && points.length > 1) {
      map.fitBounds(points, { padding: [32, 32], maxZoom: 15 });
    }
  }, [markers, fitBounds]);

  // Follow an externally controlled centre (e.g. coordinates typed in a form).
  const centerLat = center ? center[0] : null;
  const centerLng = center ? center[1] : null;
  useEffect(() => {
    const map = mapRef.current;
    if (!map || centerLat == null || centerLng == null) return;
    if (!map.getBounds().contains([centerLat, centerLng])) {
      map.setView([centerLat, centerLng], Math.max(map.getZoom(), 12));
    }
  }, [centerLat, centerLng]);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={ariaLabel}
      style={{
        height,
        width: '100%',
        borderRadius: frame ? 'var(--radius-xl)' : 'var(--radius)',
        border: frame ? '4px solid var(--c-ink)' : '1px solid var(--c-border)',
        boxShadow: frame ? 'var(--shadow-xl)' : undefined,
        boxSizing: 'border-box',
        overflow: 'hidden',
        zIndex: 0,
      }}
    />
  );
}

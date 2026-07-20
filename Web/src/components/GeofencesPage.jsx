import React, { useEffect, useMemo, useRef } from 'react';
import { Plus } from 'lucide-react';

const serializePoints = (points) => {
  if (!points || !points.length) return '';
  return points.map(([lat, lng]) => `${lng.toFixed(6)}, ${lat.toFixed(6)}`).join('\n');
};

const extractLatLngs = (layer) => {
  if (!layer) return null;
  const latlngs = layer.getLatLngs ? layer.getLatLngs() : [];
  if (Array.isArray(latlngs[0])) {
    return latlngs[0].map((point) => [point.lat, point.lng]);
  }
  return latlngs.map((point) => [point.lat, point.lng]);
};

export default function GeofencesPage({ geoName, geoDesc, geoCoordinates, geoError, geoSuccess, neighborhoods = [], onChangeName, onChangeDesc, onChangeCoordinates, onSubmit }) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const drawnItemsRef = useRef(null);
  const drawControlRef = useRef(null);
  const polygonLayerRef = useRef(null);

  const polygonPoints = useMemo(() => {
    const rows = geoCoordinates.split('\n').map((line) => line.trim()).filter(Boolean);
    const coords = rows
      .map((line) => {
        const parts = line.split(',').map((str) => str.trim());
        if (parts.length !== 2) return null;
        const lng = Number(parts[0]);
        const lat = Number(parts[1]);
        return Number.isFinite(lat) && Number.isFinite(lng) ? [lat, lng] : null;
      })
      .filter(Boolean);
    return coords.length >= 3 ? coords : null;
  }, [geoCoordinates]);

  const mapCenter = useMemo(() => {
    if (!polygonPoints) return [28.6139, 77.2090];
    const latSum = polygonPoints.reduce((sum, pt) => sum + pt[0], 0);
    const lngSum = polygonPoints.reduce((sum, pt) => sum + pt[1], 0);
    return [latSum / polygonPoints.length, lngSum / polygonPoints.length];
  }, [polygonPoints]);

  useEffect(() => {
    const L = window.L;
    if (!mapContainerRef.current || !L || !L.Control.Draw) return;

    if (!mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current, {
        center: mapCenter,
        zoom: 13,
        scrollWheelZoom: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(mapRef.current);

      drawnItemsRef.current = L.featureGroup().addTo(mapRef.current);

      drawControlRef.current = new L.Control.Draw({
        edit: {
          featureGroup: drawnItemsRef.current,
          remove: true,
        },
        draw: {
          polygon: {
            allowIntersection: false,
            showArea: true,
            shapeOptions: {
              color: '#22c55e',
              fillColor: 'rgba(34, 197, 94, 0.18)',
              weight: 3,
            },
          },
          polyline: false,
          rectangle: false,
          circle: false,
          marker: false,
          circlemarker: false,
        },
      });

      mapRef.current.addControl(drawControlRef.current);

      mapRef.current.on('draw:created', (event) => {
        const { layer } = event;
        drawnItemsRef.current.clearLayers();
        drawnItemsRef.current.addLayer(layer);
        polygonLayerRef.current = layer;
        const points = extractLatLngs(layer);
        onChangeCoordinates({ target: { value: serializePoints(points) } });
      });

      mapRef.current.on('draw:edited', (event) => {
        const layers = event.layers;
        layers.eachLayer((layer) => {
          polygonLayerRef.current = layer;
          const points = extractLatLngs(layer);
          onChangeCoordinates({ target: { value: serializePoints(points) } });
        });
      });

      mapRef.current.on('draw:deleted', () => {
        polygonLayerRef.current = null;
        onChangeCoordinates({ target: { value: '' } });
      });
    }
  }, [mapCenter, onChangeCoordinates]);

  // Effect to draw existing neighborhoods from the DB
  const existingLayersRef = useRef([]);
  useEffect(() => {
    const L = window.L;
    if (!mapRef.current || !L) return;

    // Clear old existing layers if any
    existingLayersRef.current.forEach((layer) => mapRef.current.removeLayer(layer));
    existingLayersRef.current = [];

    neighborhoods.forEach((neighborhood) => {
      if (neighborhood.boundary && neighborhood.boundary.coordinates && neighborhood.boundary.coordinates[0]) {
        // Mongo stores as [lng, lat], Leaflet wants [lat, lng]
        const latLngs = neighborhood.boundary.coordinates[0].map((coord) => [coord[1], coord[0]]);
        
        const layer = L.polygon(latLngs, {
          color: '#3b82f6', // blue for existing
          fillColor: 'rgba(59, 130, 246, 0.1)',
          weight: 2,
        }).addTo(mapRef.current);
        
        layer.bindPopup(`<strong>${neighborhood.name}</strong><br/>${neighborhood.description || ''}`);
        existingLayersRef.current.push(layer);
      }
    });
  }, [neighborhoods]);

  useEffect(() => {
    const L = window.L;
    if (!mapRef.current || !L) return;

    if (polygonPoints) {
      if (polygonLayerRef.current) {
        polygonLayerRef.current.setLatLngs(polygonPoints);
      } else {
        polygonLayerRef.current = L.polygon(polygonPoints, {
          color: '#22c55e',
          fillColor: 'rgba(34, 197, 94, 0.18)',
          weight: 3,
        }).addTo(drawnItemsRef.current);
      }
      mapRef.current.fitBounds(polygonLayerRef.current.getBounds(), { padding: [20, 20] });
    } else if (polygonLayerRef.current) {
      drawnItemsRef.current.clearLayers();
      polygonLayerRef.current = null;
    }
  }, [polygonPoints]);

  return (
    <div className="geofence-grid">
      <div className="page-panel">
        <div className="page-panel-header">
          <div>
            <h2>Define Neighborhood Geofence</h2>
            <p className="page-title-desc">Draw boundary geofence zones in which local residents are registered.</p>
          </div>
        </div>

        {geoError && <div className="form-alert-error">{geoError}</div>}
        {geoSuccess && <div className="form-alert-success">{geoSuccess}</div>}

        <form onSubmit={onSubmit} className="panel-content">
          <div className="form-group">
            <label>Neighborhood Name</label>
            <input type="text" className="input-field" value={geoName} onChange={onChangeName} placeholder="e.g. Greenwood Heights" required />
          </div>
          <div className="form-group">
            <label>Description</label>
            <input type="text" className="input-field" value={geoDesc} onChange={onChangeDesc} placeholder="e.g. Scenic central residential sector" />
          </div>
          <div className="form-group">
            <label>Boundary Polygon Coordinates (longitude, latitude)</label>
            <span className="small-text muted-text">Draw a polygon on the map or enter one point per line.</span>
            <textarea
              className="input-field"
              style={{ height: '130px', fontFamily: 'monospace', resize: 'vertical' }}
              value={geoCoordinates}
              onChange={onChangeCoordinates}
              placeholder="77.2090, 28.6139\n77.2200, 28.6200\n77.2300, 28.6100\n77.2150, 28.6050"
              required
            />
          </div>
          <button type="submit" className="btn btn-primary btn-full">
            <Plus size={16} /> Activate Geofence
          </button>
        </form>
      </div>

      <div className="page-panel geofence-radar-card">
        <div className="page-panel-header">
          <div>
            <h2>Geofence Preview</h2>
            <p className="page-title-desc">Draw your geofence directly on the map and preview it instantly.</p>
          </div>
        </div>

        <div className="geofence-radar">
          <div ref={mapContainerRef} className="geofence-map leaflet-map" />
          <div className="neighborhood-summary-card">
            <div className="summary-card-row">
              <strong>{polygonPoints ? `${polygonPoints.length}-Point Geofence` : 'No valid geofence yet'}</strong>
              <span className={`badge ${polygonPoints ? 'badge-success' : 'badge-warning'}`}>
                {polygonPoints ? 'Preview Ready' : 'Draw a polygon or paste coordinates'}
              </span>
            </div>
            <p className="summary-card-note">
              {polygonPoints
                ? 'Your geofence is displayed on the map above. Draw or edit the polygon to update the fence.'
                : 'Use the draw tool at the top-left of the map to create a geofence boundary.'}
            </p>
          </div>
          
          <div className="neighborhoods-list" style={{ marginTop: '20px' }}>
            <h3>Existing Neighborhoods ({neighborhoods.length})</h3>
            <div style={{ display: 'grid', gap: '10px', marginTop: '10px', maxHeight: '300px', overflowY: 'auto' }}>
              {neighborhoods.map((n) => (
                <div key={n._id} className="glass-card" style={{ padding: '12px' }}>
                  <div style={{ fontWeight: '600' }}>{n.name}</div>
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{n.description || 'No description'}</div>
                </div>
              ))}
              {neighborhoods.length === 0 && <div className="muted-text">No geofences found.</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

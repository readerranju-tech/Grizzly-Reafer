import React, { useState } from 'react';
import { ChildDevice } from '../types';
import { Navigation, MapPin, ShieldAlert, Plus, Radio, Zap, Compass, RotateCw } from 'lucide-react';

interface GPSMapProps {
  child: ChildDevice;
  onRefreshGPS: () => void;
  isRefreshing: boolean;
}

interface Geofence {
  id: string;
  name: string;
  lat: number;
  lng: number;
  radiusMeters: number;
  type: 'safe' | 'danger';
}

export default function GPSMap({ child, onRefreshGPS, isRefreshing }: GPSMapProps) {
  // Mock Geofences in Jakarta (centered around typical child coordinates)
  const [geofences, setGeofences] = useState<Geofence[]>([
    { id: 'geo-1', name: 'Sekolah Utama', lat: -6.2100, lng: 106.8400, radiusMeters: 300, type: 'safe' },
    { id: 'geo-2', name: 'Apartemen Rumah', lat: -6.1800, lng: 106.8200, radiusMeters: 150, type: 'safe' },
    { id: 'geo-3', name: 'Zona Terlarang (Gamer Cafe)', lat: -6.2400, lng: 106.8000, radiusMeters: 200, type: 'danger' }
  ]);

  const [newFenceName, setNewFenceName] = useState('');
  const [newFenceType, setNewFenceType] = useState<'safe' | 'danger'>('safe');
  const [newFenceRadius, setNewFenceRadius] = useState(200);

  // SVG grid calculation helpers
  // Let's project Jakarta lat/lng (-6.1 to -6.3 and 106.75 to 106.95) to coordinate bounds (50 to 450)
  const mapLatMin = -6.2800;
  const mapLatMax = -6.1000;
  const mapLngMin = 106.7500;
  const mapLngMax = 106.9500;

  const projectLatLng = (lat: number, lng: number) => {
    const x = ((lng - mapLngMin) / (mapLngMax - mapLngMin)) * 400 + 50;
    const y = (1 - (lat - mapLatMin) / (mapLatMax - mapLatMin)) * 250 + 50; // invert y for SVG coordinate space
    return { x, y };
  };

  const addGeofenceAtCurrent = () => {
    if (!newFenceName) return;
    const newFence: Geofence = {
      id: `geo-${Date.now()}`,
      name: newFenceName,
      lat: child.gps.lat,
      lng: child.gps.lng,
      radiusMeters: newFenceRadius,
      type: newFenceType
    };
    setGeofences([...geofences, newFence]);
    setNewFenceName('');
  };

  const childCoords = projectLatLng(child.gps.lat, child.gps.lng);

  // Trace some recent mock travel path trail circles based on child coordinates
  const travelTrails = [
    { lat: child.gps.lat - 0.008, lng: child.gps.lng - 0.005, time: "10:15" },
    { lat: child.gps.lat - 0.004, lng: child.gps.lng - 0.002, time: "10:30" },
    { lat: child.gps.lat - 0.001, lng: child.gps.lng - 0.001, time: "10:45" },
    { lat: child.gps.lat, lng: child.gps.lng, time: "Now" }
  ].map(trail => projectLatLng(trail.lat, trail.lng));

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6" id="gps-map-container">
      {/* Visual Vector Interactive Map */}
      <div className="xl:col-span-8 flex flex-col bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden p-4">
        {/* Map Header with Real-time GPS coordinates */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4" id="map-header-telemetry">
          <div>
            <span className="text-[10px] text-slate-500 font-mono block">GPS TRACKER REAL-TIME</span>
            <h3 className="font-bold text-xs text-slate-200 uppercase tracking-wide">
              {child.name} • {child.gps.speed > 0 ? `BERGERAK (${child.gps.speed} km/h)` : 'DIAM'}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onRefreshGPS}
              disabled={isRefreshing}
              className="py-1.5 px-3 bg-slate-800 hover:bg-slate-700 disabled:opacity-45 text-slate-300 rounded-lg text-[10px] font-semibold flex items-center gap-1.5 transition-all"
            >
              <RotateCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
              REFRESH GPS
            </button>
            <div className="bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 text-[10px] font-mono text-blue-400">
              {child.gps.lat.toFixed(5)}, {child.gps.lng.toFixed(5)}
            </div>
          </div>
        </div>

        {/* SVG Tactical Vector Map View */}
        <div className="relative bg-slate-950 border border-slate-800 rounded-xl flex-1 min-h-[340px] overflow-hidden" id="svg-vector-map">
          {/* Tactical Overlay Grid and compass */}
          <div className="absolute top-3 left-3 flex gap-2 items-center text-[9px] font-mono text-slate-600 bg-slate-900/60 py-0.5 px-1.5 rounded border border-slate-800 pointer-events-none">
            <Compass className="w-3 h-3 text-blue-500 animate-pulse" />
            <span>JAKARTA VECTOR ENGINE v1.2</span>
          </div>

          <svg className="w-full h-full min-h-[340px]" viewBox="0 0 500 350" xmlns="http://www.w3.org/2000/svg">
            {/* Map Grid Gridlines */}
            <defs>
              <pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse">
                <path d="M 25 0 L 0 0 0 25" fill="none" stroke="#1e293b" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />

            {/* Simulated Map Streets / Highways */}
            <g stroke="#334155" strokeWidth="1.5" strokeLinecap="round" opacity="0.3">
              <path d="M 50,50 L 450,50 M 50,150 L 450,150 M 50,250 L 450,250" />
              <path d="M 100,50 L 100,300 M 250,50 L 250,300 M 400,50 L 400,300" />
            </g>
            {/* Simulated Highway Diagonal Ringroad */}
            <path d="M 50,300 L 250,150 L 450,50" stroke="#475569" strokeWidth="2.5" fill="none" opacity="0.25" strokeDasharray="5,5" />

            {/* Render Geofences */}
            {geofences.map(fence => {
              const pos = projectLatLng(fence.lat, fence.lng);
              const isSafe = fence.type === 'safe';
              return (
                <g key={fence.id}>
                  {/* Outer circle perimeter */}
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={fence.radiusMeters / 12} // Scale radius slightly to fit SVG bounds
                    fill={isSafe ? '#10b981' : '#ef4444'}
                    fillOpacity="0.06"
                    stroke={isSafe ? '#10b981' : '#ef4444'}
                    strokeWidth="1"
                    strokeDasharray="3,3"
                  />
                  {/* Centered geofence text tag */}
                  <text
                    x={pos.x}
                    y={pos.y - (fence.radiusMeters / 12) - 4}
                    textAnchor="middle"
                    fill={isSafe ? '#34d399' : '#f87171'}
                    fontSize="7"
                    fontFamily="monospace"
                  >
                    {fence.name}
                  </text>
                </g>
              );
            })}

            {/* Travel Path Trail Lines */}
            <polyline
              points={travelTrails.map(t => `${t.x},${t.y}`).join(' ')}
              fill="none"
              stroke="#2563eb"
              strokeWidth="2"
              strokeDasharray="4,4"
              opacity="0.6"
            />

            {/* Historical Path Trail Circles */}
            {travelTrails.map((trail, index) => (
              <circle
                key={index}
                cx={trail.x}
                cy={trail.y}
                r="4"
                fill="#3b82f6"
                opacity={0.3 + index * 0.2}
              />
            ))}

            {/* Current child indicator dot */}
            <g transform={`translate(${childCoords.x}, ${childCoords.y})`}>
              {/* Pulsating live radar circle */}
              <circle r="14" fill="#3b82f6" opacity="0.2">
                <animate attributeName="r" values="8;18;8" dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.4;0;0.4" dur="2s" repeatCount="indefinite" />
              </circle>
              <circle r="6" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="2" />
            </g>
          </svg>

          {/* Quick HUD overlay overlay */}
          <div className="absolute bottom-3 right-3 left-3 bg-slate-900/90 border border-slate-800 p-2.5 rounded-lg flex items-center justify-between text-[10px] text-slate-300">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-400" />
              <span className="font-semibold text-slate-200 truncate max-w-xs">{child.gps.address}</span>
            </div>
            <span className="text-slate-500 text-[9px] font-mono shrink-0">
              Akurasi: ±{child.gps.accuracy}m
            </span>
          </div>
        </div>
      </div>

      {/* Geofence Rules Setup Panel */}
      <div className="xl:col-span-4 space-y-6">
        {/* Geofencing rules management */}
        <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800/80">
          <div className="flex items-center gap-2 mb-4">
            <Radio className="w-4 h-4 text-blue-400" />
            <h3 className="font-semibold text-xs text-slate-200 uppercase tracking-wide">PENGATURAN GEOFENCING</h3>
          </div>

          <p className="text-[10px] text-slate-400 mb-4 leading-relaxed">
            Buat zona perimeter geofence aman (Rumah, Sekolah) atau berbahaya (Gamer Cafe, Mal) di koordinat lokasi saat ini untuk menerima notifikasi otomatis.
          </p>

          <div className="space-y-3 p-3 bg-slate-950 rounded-xl border border-slate-800 mb-4" id="geofence-creation-box">
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Nama Geofence Baru</label>
              <input
                type="text"
                placeholder="Contoh: Sekolah, Rumah, Bimbel"
                className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                value={newFenceName}
                onChange={(e) => setNewFenceName(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Kategori Geofence</label>
                <select
                  className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                  value={newFenceType}
                  onChange={(e) => setNewFenceType(e.target.value as 'safe' | 'danger')}
                >
                  <option value="safe">Zona Aman</option>
                  <option value="danger">Zona Bahaya</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Radius (Meter)</label>
                <select
                  className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                  value={newFenceRadius}
                  onChange={(e) => setNewFenceRadius(Number(e.target.value))}
                >
                  <option value={100}>100 Meter</option>
                  <option value={200}>200 Meter</option>
                  <option value={300}>300 Meter</option>
                  <option value={500}>500 Meter</option>
                </select>
              </div>
            </div>

            <button
              onClick={addGeofenceAtCurrent}
              disabled={!newFenceName}
              className="w-full mt-1.5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded text-[10px] font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              TERAPKAN GEOFENCE SEKARANG
            </button>
          </div>

          {/* Active geofences list */}
          <div className="space-y-2">
            <span className="text-[9px] text-slate-500 font-mono tracking-wider block uppercase">DAFTAR GEOFENCE AKTIF ({geofences.length})</span>
            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {geofences.map(fence => (
                <div key={fence.id} className="p-2 bg-slate-950/60 border border-slate-800/80 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${fence.type === 'safe' ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                    <span className="text-[10px] text-slate-300 font-semibold">{fence.name}</span>
                  </div>
                  <span className="text-[9px] font-mono text-slate-500">
                    r: {fence.radiusMeters}m
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

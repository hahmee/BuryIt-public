'use client';

/**
 * GlobeSceneSimple
 *
 * 실험용 Mapbox Globe 씬
 * - Mapbox Globe projection으로 실제 지구본 표시
 * - 타겟 위치로 flyTo 애니메이션
 * - Mapbox가 자동으로 zoom 시 일반 지도로 전환
 */

import { useEffect, useRef, useState } from 'react';
import Map, {
  type MapRef,
  type ViewStateChangeEvent
} from 'react-map-gl/mapbox';
import 'mapbox-gl/dist/mapbox-gl.css';

// Mapbox GL specific types not fully covered by react-map-gl
type MapboxProjection = { name: 'globe' | 'mercator' };
type MapboxFog = {
  color: string;
  'high-color': string;
  'horizon-blend': number;
  'space-color': string;
  'star-intensity': number;
};

interface GlobeSceneSimpleProps {
  targetLocation: { lat: number; lng: number };
  onZoomIn?: () => void;
}

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';

export function GlobeSceneSimple({ targetLocation }: GlobeSceneSimpleProps) {
  const mapRef = useRef<MapRef>(null);
  const [hasFlown, setHasFlown] = useState(false);
  const [viewState, setViewState] = useState({
    longitude: 0,
    latitude: 20,
    zoom: 0.5,
    pitch: 0,
    bearing: 0
  });

  // Initial flyTo animation
  useEffect(() => {
    if (!mapRef.current || hasFlown) return;

    const performFlyTo = () => {
      const map = mapRef.current?.getMap();
      if (!map) return;

      map.flyTo({
        center: [targetLocation.lng, targetLocation.lat],
        zoom: 2.5,
        duration: 3000,
        essential: true
      });

      setHasFlown(true);
    };

    // Wait a bit for map to fully initialize
    const timer = setTimeout(performFlyTo, 500);
    return () => clearTimeout(timer);
  }, [targetLocation, hasFlown]);

  // Handle viewport change
  const handleMove = (evt: ViewStateChangeEvent) => {
    setViewState(evt.viewState);
    // Note: Mapbox automatically transitions from globe to map projection on zoom
  };

  return (
    <div className='absolute inset-0'>
      <Map
        ref={mapRef}
        {...viewState}
        onMove={handleMove}
        mapboxAccessToken={MAPBOX_TOKEN}
        mapStyle='mapbox://styles/mapbox/dark-v11'
        style={{ width: '100%', height: '100%' }}
        projection={{ name: 'globe' } as MapboxProjection}
        minZoom={0}
        maxZoom={18}
        attributionControl={true}
        fog={
          {
            color: 'rgb(10, 10, 20)',
            'high-color': 'rgb(20, 20, 40)',
            'horizon-blend': 0.1,
            'space-color': 'rgb(0, 0, 5)',
            'star-intensity': 0.8
          } as MapboxFog
        }
      >
        {/* Instruction overlay */}
        <div className='pointer-events-none absolute right-0 bottom-8 left-0 flex items-center justify-center'>
          <div className='animate-pulse rounded-lg bg-black/50 px-6 py-3 text-center text-white/80 backdrop-blur-sm'>
            <div className='text-sm font-light'>
              Keep zooming - Globe auto-transitions to map
            </div>
          </div>
        </div>
      </Map>
    </div>
  );
}

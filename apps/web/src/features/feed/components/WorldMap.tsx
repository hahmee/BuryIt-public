'use client';

import { motion } from 'motion/react';
import type { RegionFilter } from '../types';

interface WorldMapProps {
  selectedRegion: RegionFilter;
  onRegionSelect: (region: RegionFilter) => void;
  regionCounts: Record<string, number>;
}

const REGIONS = {
  asia: { name: 'Asia', color: '#3b82f6' },
  europe: { name: 'Europe', color: '#8b5cf6' },
  'north-america': { name: 'North America', color: '#10b981' },
  'south-america': { name: 'South America', color: '#f59e0b' },
  africa: { name: 'Africa', color: '#ef4444' },
  oceania: { name: 'Oceania', color: '#ec4899' }
};

export function WorldMap({
  selectedRegion,
  onRegionSelect,
  regionCounts
}: WorldMapProps) {
  const totalCount = Object.values(regionCounts).reduce((a, b) => a + b, 0);

  return (
    <div className='flex h-full flex-col'>
      {/* Header */}
      <div className='border-b border-zinc-800 p-4'>
        <h2 className='text-lg font-bold text-white'>Global Graveyard</h2>
        <p className='mt-1 text-sm text-zinc-500'>
          {totalCount} failures buried worldwide
        </p>
      </div>

      {/* Map */}
      <div className='relative flex-1 p-4'>
        <svg
          viewBox='0 0 1000 500'
          className='h-full w-full'
          style={{ filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.5))' }}
        >
          {/* Background */}
          <rect x='0' y='0' width='1000' height='500' fill='#0a0f14' rx='8' />

          {/* Grid lines for atmosphere */}
          {[...Array(10)].map((_, i) => (
            <line
              key={`h-${i}`}
              x1='0'
              y1={i * 50}
              x2='1000'
              y2={i * 50}
              stroke='#1a2530'
              strokeWidth='0.5'
            />
          ))}
          {[...Array(20)].map((_, i) => (
            <line
              key={`v-${i}`}
              x1={i * 50}
              y1='0'
              x2={i * 50}
              y2='500'
              stroke='#1a2530'
              strokeWidth='0.5'
            />
          ))}

          {/* North America */}
          <RegionPath
            d='M50 80 L200 60 L280 80 L300 150 L280 200 L220 220 L180 280 L120 260 L80 200 L40 150 Z'
            region='north-america'
            selected={selectedRegion}
            onSelect={onRegionSelect}
            count={regionCounts['north-america'] || 0}
          />

          {/* South America */}
          <RegionPath
            d='M180 280 L220 290 L260 350 L240 420 L200 460 L160 440 L140 380 L150 320 Z'
            region='south-america'
            selected={selectedRegion}
            onSelect={onRegionSelect}
            count={regionCounts['south-america'] || 0}
          />

          {/* Europe */}
          <RegionPath
            d='M420 60 L520 50 L560 80 L580 130 L540 160 L480 170 L440 140 L400 100 Z'
            region='europe'
            selected={selectedRegion}
            onSelect={onRegionSelect}
            count={regionCounts['europe'] || 0}
          />

          {/* Africa */}
          <RegionPath
            d='M440 180 L540 170 L580 200 L600 280 L560 380 L480 420 L420 380 L400 300 L420 220 Z'
            region='africa'
            selected={selectedRegion}
            onSelect={onRegionSelect}
            count={regionCounts['africa'] || 0}
          />

          {/* Asia */}
          <RegionPath
            d='M580 50 L800 40 L900 80 L920 160 L880 240 L800 280 L700 260 L620 200 L580 130 Z'
            region='asia'
            selected={selectedRegion}
            onSelect={onRegionSelect}
            count={regionCounts['asia'] || 0}
          />

          {/* Oceania */}
          <RegionPath
            d='M800 320 L900 300 L950 340 L940 400 L880 430 L820 410 L780 370 Z'
            region='oceania'
            selected={selectedRegion}
            onSelect={onRegionSelect}
            count={regionCounts['oceania'] || 0}
          />

          {/* Tombstone markers */}
          <TombstoneMarkers regionCounts={regionCounts} />
        </svg>
      </div>

      {/* Region Legend / Filter */}
      <div className='border-t border-zinc-800 p-4'>
        <div className='mb-3 flex items-center justify-between'>
          <span className='text-sm font-medium text-zinc-400'>
            Filter by Region
          </span>
          {selectedRegion !== 'all' && (
            <button
              onClick={() => onRegionSelect('all')}
              className='text-brand-secondary hover:text-brand-secondary/80 text-xs'
            >
              Clear filter
            </button>
          )}
        </div>
        <div className='flex flex-wrap gap-2'>
          {Object.entries(REGIONS).map(([key, { name, color }]) => (
            <button
              key={key}
              onClick={() => onRegionSelect(key as RegionFilter)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs transition-all ${
                selectedRegion === key
                  ? 'bg-zinc-700 text-white'
                  : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800'
              }`}
            >
              <span
                className='h-2 w-2 rounded-full'
                style={{ backgroundColor: color }}
              />
              {name}
              <span className='text-zinc-500'>({regionCounts[key] || 0})</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function RegionPath({
  d,
  region,
  selected,
  onSelect,
  count: _count
}: {
  d: string;
  region: RegionFilter;
  selected: RegionFilter;
  onSelect: (region: RegionFilter) => void;
  count: number;
}) {
  const isSelected = selected === region;
  const config = REGIONS[region as keyof typeof REGIONS];

  return (
    <motion.path
      d={d}
      fill={isSelected ? config.color : '#1e293b'}
      stroke={config.color}
      strokeWidth={isSelected ? 2 : 1}
      opacity={selected === 'all' || isSelected ? 0.8 : 0.3}
      className='cursor-pointer transition-all'
      whileHover={{ opacity: 1, scale: 1.02 }}
      onClick={() => onSelect(isSelected ? 'all' : region)}
      style={{ transformOrigin: 'center' }}
    />
  );
}

function TombstoneMarkers({
  regionCounts
}: {
  regionCounts: Record<string, number>;
}) {
  // Marker positions for each region (approximate centers)
  const markers = [
    {
      region: 'north-america',
      x: 180,
      y: 150,
      count: regionCounts['north-america'] || 0
    },
    {
      region: 'south-america',
      x: 200,
      y: 370,
      count: regionCounts['south-america'] || 0
    },
    { region: 'europe', x: 490, y: 110, count: regionCounts['europe'] || 0 },
    { region: 'africa', x: 500, y: 300, count: regionCounts['africa'] || 0 },
    { region: 'asia', x: 750, y: 150, count: regionCounts['asia'] || 0 },
    { region: 'oceania', x: 870, y: 370, count: regionCounts['oceania'] || 0 }
  ];

  return (
    <g>
      {markers.map(
        ({ region, x, y, count }) =>
          count > 0 && (
            <g key={region} transform={`translate(${x}, ${y})`}>
              {/* Glow */}
              <motion.circle
                r='20'
                fill={REGIONS[region as keyof typeof REGIONS].color}
                opacity='0.3'
                animate={{ r: [20, 25, 20], opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              {/* Tombstone icon */}
              <path
                d='M-6 8 L-6 -4 Q-6 -10 0 -12 Q6 -10 6 -4 L6 8 Z'
                fill='#d4d4d8'
                stroke='#52525b'
                strokeWidth='1'
              />
              {/* Count */}
              <text
                y='24'
                textAnchor='middle'
                fill='#a1a1aa'
                fontSize='10'
                fontWeight='bold'
              >
                {count}
              </text>
            </g>
          )
      )}
    </g>
  );
}

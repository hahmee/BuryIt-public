'use client';

import type { TabType, Tab } from '../types';

const TABS: Tab[] = [
  { id: 'hot', label: 'Hot' },
  { id: 'trending', label: 'Rising' },
  { id: 'location', label: 'Nearby' },
  { id: 'category', label: 'Topics' }
];

interface ExploreHeaderProps {
  searchQuery: string;
  activeTab: TabType;
  isSearching: boolean;
  onSearchChange: (value: string) => void;
  onTabChange: (tab: TabType) => void;
}

export function ExploreHeader({
  searchQuery: _searchQuery,
  activeTab,
  isSearching,
  onSearchChange: _onSearchChange,
  onTabChange
}: ExploreHeaderProps) {
  return (
    <div className='sticky top-14 z-30 border-b border-zinc-800/50 bg-[#0a0a0a]/95 backdrop-blur-xl'>
      {!isSearching && (
        <div className='scrollbar-hide flex overflow-x-auto'>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`relative min-w-fit flex-1 px-4 py-4 text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'text-white'
                  : 'text-zinc-500 hover:bg-zinc-800/50'
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <span className='absolute bottom-0 left-1/2 h-1 w-14 -translate-x-1/2 rounded-full bg-gradient-to-r from-purple-500 to-fuchsia-500' />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

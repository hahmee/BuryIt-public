'use client';

import { ToggleChip } from '@/components/ui/chip';
import { BURIAL_STYLES, type BurialStyleId } from '../types/burial-styles';

interface StyleSelectorProps {
  value: BurialStyleId;
  onChange: (style: BurialStyleId) => void;
}

export function StyleSelector({ value, onChange }: StyleSelectorProps) {
  return (
    <div className='flex flex-wrap gap-2'>
      {BURIAL_STYLES.map((style) => {
        const isSelected = value === style.id;

        return (
          <ToggleChip
            key={style.id}
            variant='brand'
            size='sm'
            active={isSelected}
            onClick={() => onChange(style.id)}
            icon={<span>{style.emoji}</span>}
          >
            {style.name}
          </ToggleChip>
        );
      })}
    </div>
  );
}

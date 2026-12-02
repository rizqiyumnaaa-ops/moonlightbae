import React from 'react';
import { Check } from 'lucide-react';
import { usePhotoEditor } from '../../hooks/usePhotoEditor';
import { FILTER_LIST } from '../../templates/filters';

export const FilterSelector: React.FC = () => {
  const { selectedFilter, setFilter } = usePhotoEditor();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-mono text-xs font-bold uppercase text-digitalblue">
          Filter Panel (11 Film LUTs)
        </h4>
        <span className="font-vt text-sm text-ink">CANVAS REALTIME</span>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {FILTER_LIST.map((filter) => {
          const active = selectedFilter === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              onClick={() => setFilter(filter.id)}
              className={`flex items-center gap-2.5 border-2 border-ink p-2 text-left transition ${
                active ? 'bg-butter shadow-hard-sm' : 'bg-cloud hover:bg-babypink'
              }`}
            >
              <div
                className="h-10 w-10 shrink-0 border-2 border-ink"
                style={{
                  background:
                    'linear-gradient(135deg, #F5C6D6 0%, #91C9E8 50%, #BDA7DC 100%)',
                  filter: filter.cssFilter === 'none' ? undefined : filter.cssFilter,
                }}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="truncate font-pixelify text-sm font-bold text-ink">
                    {filter.name}
                  </span>
                  {active && <Check className="h-4 w-4 shrink-0 text-ink" />}
                </div>
                <p className="truncate text-[10px] text-ink/75">{filter.description}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

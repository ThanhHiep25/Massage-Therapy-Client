import React from 'react';

interface TooltipPayloadItem {
  name?: string;
  value?: number | string;
  color?: string;
}

interface ModernTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  valueFormatter?: (value: number | string, name?: string) => string;
}

export const ModernTooltip: React.FC<ModernTooltipProps> = ({
  active,
  payload,
  label,
  valueFormatter,
}) => {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-lg border border-stone-800/90 bg-stone-900/95 px-3.5 py-2.5 text-xs text-stone-100 shadow-xl backdrop-blur-sm">
      {label && (
        <p className="mb-1.5 font-medium text-stone-300 border-b border-stone-800 pb-1">
          {label}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-stone-300">
              <span
                className="h-2 w-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: entry.color || '#C5A059' }}
              />
              <span>{entry.name}</span>
            </span>
            <span className="font-semibold tabular-nums text-white">
              {valueFormatter
                ? valueFormatter(entry.value ?? 0, entry.name)
                : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

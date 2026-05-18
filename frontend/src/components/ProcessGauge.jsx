import { useMemo } from 'react';
import { getTagStatus } from '../utils/alarmRules';
import clsx from 'clsx';

const STATUS_COLOR = {
  NORMAL:  { bar: 'bg-plant-safe',   text: 'text-plant-safe',   border: 'border-plant-safe/30' },
  WARNING: { bar: 'bg-plant-warn',   text: 'text-plant-warn',   border: 'border-plant-warn/30' },
  DANGER:  { bar: 'bg-plant-danger', text: 'text-plant-danger', border: 'border-plant-danger/30' },
};

export default function ProcessGauge({ tag, value }) {
  const status = useMemo(() => getTagStatus(tag, value ?? tag.nominal), [tag, value]);
  const colors = STATUS_COLOR[status];
  const pct = value !== undefined
    ? Math.round(((value - tag.min) / (tag.max - tag.min)) * 100)
    : 50;

  return (
    <div className={clsx(
      "bg-plant-panel border rounded-lg p-3 flex flex-col gap-2",
      colors.border,
      status === 'DANGER' && 'alarm-pulse'
    )}>
      <div className="flex justify-between items-start">
        <div>
          <div className="text-xs text-plant-muted font-mono">{tag.id}</div>
          <div className="text-sm font-display font-semibold text-plant-text">{tag.name}</div>
        </div>
        <div className="text-right">
          <div className={clsx("text-lg font-mono font-bold", colors.text)}>
            {value?.toFixed(1) ?? '—'}
          </div>
          <div className="text-xs text-plant-muted">{tag.unit}</div>
        </div>
      </div>

      <div className="relative h-2 bg-plant-border rounded-full overflow-hidden">
        <div
          className="absolute top-0 h-full bg-amber-900/40"
          style={{
            left:  `${((tag.warnLow  - tag.min) / (tag.max - tag.min)) * 100}%`,
            width: `${((tag.warnHigh - tag.warnLow) / (tag.max - tag.min)) * 100}%`,
          }}
        />
        <div
          className={clsx("absolute top-0 left-0 h-full rounded-full transition-all duration-500", colors.bar)}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="flex justify-between text-xs text-plant-muted font-mono">
        <span>{tag.min}</span>
        <span className={clsx("text-xs font-mono px-1 rounded", {
          'bg-green-900/50 text-plant-safe':  status === 'NORMAL',
          'bg-amber-900/50 text-plant-warn':  status === 'WARNING',
          'bg-red-900/50 text-plant-danger':  status === 'DANGER',
        })}>
          {status}
        </span>
        <span>{tag.max}</span>
      </div>
    </div>
  );
}
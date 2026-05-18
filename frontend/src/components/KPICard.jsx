import clsx from 'clsx';

export default function KPICard({ label, value, unit, target, trend, color = 'accent' }) {
  const colorMap = {
    accent: 'text-plant-accent border-plant-accent/30',
    safe:   'text-plant-safe border-plant-safe/30',
    info:   'text-plant-info border-plant-info/30',
    warn:   'text-plant-warn border-plant-warn/30',
  };

  const aboveTarget = target !== undefined ? value >= target : null;

  return (
    <div className={clsx(
      "bg-plant-panel border rounded-lg p-4 flex flex-col gap-2 relative overflow-hidden",
      colorMap[color]
    )}>
      <div className={clsx(
        "absolute inset-0 opacity-5",
        color === 'safe' ? 'bg-green-500' : color === 'info' ? 'bg-blue-500' : 'bg-amber-500'
      )} />

      <span className="text-plant-muted text-xs font-mono tracking-wider uppercase">{label}</span>
      <div className="flex items-end gap-2">
        <span className={clsx("text-3xl font-display font-bold", colorMap[color].split(' ')[0])}>
          {value ?? '—'}
        </span>
        <span className="text-plant-muted text-sm mb-1">{unit}</span>
      </div>

      {target !== undefined && (
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-plant-muted">TGT: {target}{unit}</span>
          <span className={aboveTarget ? 'text-plant-safe' : 'text-plant-danger'}>
            {aboveTarget ? '▲ ON TARGET' : '▼ BELOW TARGET'}
          </span>
        </div>
      )}
    </div>
  );
}
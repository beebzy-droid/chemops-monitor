import { usePlantData } from '../context/PlantDataContext';
import { Activity, Pause, Play, AlertTriangle } from 'lucide-react';
import clsx from 'clsx';

export default function Header() {
  const { alarms, isPaused, setIsPaused, snapshot } = usePlantData();
  const activeAlarms = alarms.filter(a => !a.acked);
  const dangerAlarms = activeAlarms.filter(a => a.severity === 'DANGER');

  return (
    <header className="flex items-center justify-between px-6 py-3 border-b border-plant-border bg-plant-panel">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-plant-safe glow-green alarm-pulse" />
          <span className="font-display text-xl font-bold tracking-widest text-plant-accent uppercase">
            ChemOps Monitor
          </span>
        </div>
        <span className="text-plant-muted text-xs font-mono">
          UNIT-01 · Phenol Synthesis Plant
        </span>
      </div>

      <div className="flex items-center gap-6">
        {activeAlarms.length > 0 && (
          <div className={clsx(
            "flex items-center gap-2 px-3 py-1 rounded text-xs font-mono",
            dangerAlarms.length > 0
              ? "bg-red-900/50 text-red-400 border border-red-700 alarm-pulse"
              : "bg-amber-900/50 text-amber-400 border border-amber-700"
          )}>
            <AlertTriangle size={12} />
            {activeAlarms.length} ACTIVE ALARM{activeAlarms.length !== 1 ? 'S' : ''}
          </div>
        )}

        <span className="text-plant-muted text-xs font-mono">
          {snapshot?.timestamp?.toLocaleTimeString() ?? '--:--:--'}
        </span>

        <button
          onClick={() => setIsPaused(p => !p)}
          className="flex items-center gap-2 px-3 py-1 border border-plant-border rounded text-xs font-mono hover:border-plant-accent transition-colors"
        >
          {isPaused ? <Play size={12} /> : <Pause size={12} />}
          {isPaused ? 'RESUME' : 'LIVE'}
        </button>
      </div>
    </header>
  );
}
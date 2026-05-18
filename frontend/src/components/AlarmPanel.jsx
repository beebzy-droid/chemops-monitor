import { usePlantData } from '../context/PlantDataContext';
import { Check, CheckCheck } from 'lucide-react';
import clsx from 'clsx';

export default function AlarmPanel() {
  const { alarms, ackAlarm, ackAllAlarms } = usePlantData();
  const active = alarms.filter(a => !a.acked);
  const acked  = alarms.filter(a => a.acked).slice(0, 5);

  return (
    <div className="bg-plant-panel border border-plant-border rounded-lg p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-mono text-plant-muted uppercase tracking-wider">
          Alarms & Events
          {active.length > 0 && (
            <span className="ml-2 px-1.5 py-0.5 bg-red-900/50 text-red-400 rounded text-xs">
              {active.length}
            </span>
          )}
        </h3>
        {active.length > 0 && (
          <button
            onClick={ackAllAlarms}
            className="flex items-center gap-1 text-xs text-plant-muted hover:text-plant-text font-mono"
          >
            <CheckCheck size={12} /> ACK ALL
          </button>
        )}
      </div>

      <div className="space-y-1 max-h-48 overflow-y-auto">
        {active.length === 0 && (
          <div className="text-center py-6 text-plant-muted text-xs font-mono">
            ✓ NO ACTIVE ALARMS
          </div>
        )}

        {active.map(alarm => (
          <div key={alarm.id} className={clsx(
            "flex items-start gap-2 p-2 rounded border text-xs font-mono",
            alarm.severity === 'DANGER'
              ? 'border-red-700/50 bg-red-900/20 text-red-400'
              : 'border-amber-700/50 bg-amber-900/20 text-amber-400'
          )}>
            <div className={clsx("w-1.5 h-1.5 rounded-full mt-1 flex-shrink-0",
              alarm.severity === 'DANGER' ? 'bg-red-400 alarm-pulse' : 'bg-amber-400'
            )} />
            <div className="flex-1">
              <div className="font-bold">[{alarm.severity}] {alarm.tagId}</div>
              <div className="text-xs opacity-80">{alarm.message}</div>
              <div className="text-xs opacity-50 mt-0.5">
                {alarm.timestamp ? new Date(alarm.timestamp).toLocaleTimeString() : ''}
              </div>
            </div>
            <button
              onClick={() => ackAlarm(alarm.id)}
              className="text-plant-muted hover:text-plant-text p-0.5"
              title="Acknowledge"
            >
              <Check size={12} />
            </button>
          </div>
        ))}

        {acked.length > 0 && (
          <div className="text-plant-muted text-xs font-mono mt-2 opacity-50">
            {acked.length} acknowledged —
          </div>
        )}
      </div>
    </div>
  );
}
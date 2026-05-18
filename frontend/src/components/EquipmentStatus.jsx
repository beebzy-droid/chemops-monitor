import { usePlantData } from '../context/PlantDataContext';
import clsx from 'clsx';

const STATUS_CONFIG = {
  RUNNING: { label: 'RUN',     dot: 'bg-plant-safe',   text: 'text-plant-safe',   border: 'border-plant-safe/20' },
  STANDBY: { label: 'STBY',    dot: 'bg-plant-info',   text: 'text-plant-info',   border: 'border-plant-info/20' },
  FAULT:   { label: 'FAULT',   dot: 'bg-plant-danger', text: 'text-plant-danger', border: 'border-plant-danger/20 alarm-pulse' },
  OFFLINE: { label: 'OFFLINE', dot: 'bg-plant-muted',  text: 'text-plant-muted',  border: 'border-plant-border' },
};

const TYPE_ICON = {
  pump:           '⚙',
  reactor:        '⬡',
  heat_exchanger: '≋',
  valve:          '◈',
  column:         '▮',
  compressor:     '◉',
};

export default function EquipmentStatus() {
  const { snapshot, equipDefs } = usePlantData();

  return (
    <div className="bg-plant-panel border border-plant-border rounded-lg p-4">
      <h3 className="text-xs font-mono text-plant-muted uppercase tracking-wider mb-3">
        Equipment Status
      </h3>
      <div className="grid grid-cols-2 gap-2">
        {equipDefs.map(eq => {
          const status = snapshot?.equipment?.[eq.id] ?? 'OFFLINE';
          const cfg    = STATUS_CONFIG[status] ?? STATUS_CONFIG.OFFLINE;
          return (
            <div key={eq.id} className={clsx(
              "flex items-center gap-2 p-2 rounded border text-xs font-mono",
              cfg.border
            )}>
              <span className={clsx("w-2 h-2 rounded-full flex-shrink-0", cfg.dot)} />
              <span className="text-plant-muted mr-1">{TYPE_ICON[eq.type] ?? '■'}</span>
              <div className="flex-1 min-w-0">
                <div className="text-plant-text truncate">{eq.name}</div>
                <div className="text-plant-muted text-xs">{eq.id}</div>
              </div>
              <span className={clsx("text-xs font-bold", cfg.text)}>{cfg.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

export const PROCESS_TAGS = [
  { id: 'TI-101', name: 'Reactor A Temp',   unit: '°C',   nominal: 185, min: 150, max: 220, warnLow: 165, warnHigh: 200, dangerLow: 155, dangerHigh: 215 },
  { id: 'TI-102', name: 'Reactor B Temp',   unit: '°C',   nominal: 175, min: 150, max: 220, warnLow: 160, warnHigh: 195, dangerLow: 155, dangerHigh: 210 },
  { id: 'PI-101', name: 'Feed Pressure',    unit: 'barg',  nominal: 8.5, min: 5,   max: 15,  warnLow: 6.5, warnHigh: 11,  dangerLow: 5.5, dangerHigh: 13  },
  { id: 'FI-101', name: 'Feed Flow Rate',   unit: 'kg/h',  nominal: 1200,min: 800, max: 1600,warnLow: 900, warnHigh: 1450,dangerLow: 850, dangerHigh: 1500 },
  { id: 'AI-101', name: 'Reactor pH',       unit: 'pH',    nominal: 7.2, min: 4,   max: 10,  warnLow: 6.5, warnHigh: 8.0, dangerLow: 6.0, dangerHigh: 8.5  },
  { id: 'LI-101', name: 'Tank Level',       unit: '%',     nominal: 65,  min: 0,   max: 100, warnLow: 20,  warnHigh: 85,  dangerLow: 10,  dangerHigh: 95   },
  { id: 'TI-201', name: 'Condenser Out',    unit: '°C',   nominal: 45,  min: 30,  max: 80,  warnLow: 35,  warnHigh: 60,  dangerLow: 32,  dangerHigh: 70   },
  { id: 'PI-201', name: 'Column Pressure',  unit: 'barg',  nominal: 3.2, min: 1,   max: 8,   warnLow: 2.0, warnHigh: 5.0, dangerLow: 1.5, dangerHigh: 6.5  },
];

export const EQUIPMENT_LIST = [
  { id: 'P-101',  name: 'Feed Pump A',        type: 'pump',           area: 'Utilities'     },
  { id: 'P-102',  name: 'Feed Pump B',         type: 'pump',           area: 'Utilities'     },
  { id: 'R-101',  name: 'Reactor A',           type: 'reactor',        area: 'Reaction'      },
  { id: 'R-102',  name: 'Reactor B',           type: 'reactor',        area: 'Reaction'      },
  { id: 'HE-101', name: 'Feed Preheater',      type: 'heat_exchanger', area: 'Heat Transfer' },
  { id: 'V-101',  name: 'Feed Control Valve',  type: 'valve',          area: 'Feed'          },
  { id: 'C-101',  name: 'Distillation Col.',   type: 'column',         area: 'Separation'    },
  { id: 'K-101',  name: 'Compressor',          type: 'compressor',     area: 'Utilities'     },
];

let state = {};
PROCESS_TAGS.forEach(tag => { state[tag.id] = tag.nominal; });

let equipState = {};
EQUIPMENT_LIST.forEach(eq => {
  equipState[eq.id] = Math.random() > 0.1 ? 'RUNNING' : 'STANDBY';
});

export function simulateStep() {
  const tags = {};
  PROCESS_TAGS.forEach(tag => {
    const drift  = (Math.random() - 0.5) * (tag.max - tag.min) * 0.015;
    const revert = (tag.nominal - state[tag.id]) * 0.05;
    state[tag.id] = clamp(state[tag.id] + drift + revert, tag.min, tag.max);
    tags[tag.id]  = parseFloat(state[tag.id].toFixed(2));
  });

  const equipment = { ...equipState };
  EQUIPMENT_LIST.forEach(eq => {
    if (Math.random() < 0.002) {
      const states    = ['RUNNING', 'STANDBY', 'FAULT'];
      equipment[eq.id] = states[Math.floor(Math.random() * states.length)];
      equipState[eq.id] = equipment[eq.id];
    }
  });

  const kpis = {
    yield:        parseFloat((88 + Math.sin(Date.now() / 60000) * 4  + (Math.random() - 0.5) * 2).toFixed(1)),
    throughput:   parseFloat((tags['FI-101'] * 0.92).toFixed(0)),
    energyPerTon: parseFloat((2.8 + (Math.random() - 0.5) * 0.3).toFixed(2)),
    oee:          parseFloat((82 + Math.sin(Date.now() / 90000) * 6  + (Math.random() - 0.5) * 3).toFixed(1)),
  };

  return { tags, equipment, kpis, timestamp: new Date() };
}
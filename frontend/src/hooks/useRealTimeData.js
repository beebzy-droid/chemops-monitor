import { useState, useEffect, useRef, useCallback } from 'react';
import { fetchSnapshot, fetchKPIs, fetchEquipment, fetchAlarms, fetchHistory } from '../services/api';

const TICK_MS = 5000;   // 5-second refresh

// Tag definitions for gauges (match the API)
export const PROCESS_TAGS = [
  { id: 'TI-101', name: 'Reactor A Temp',  unit: '°C',   nominal: 185, min: 150, max: 220, warnLow: 165, warnHigh: 200, dangerLow: 155, dangerHigh: 215 },
  { id: 'TI-102', name: 'Reactor B Temp',  unit: '°C',   nominal: 175, min: 150, max: 220, warnLow: 160, warnHigh: 195, dangerLow: 155, dangerHigh: 210 },
  { id: 'PI-101', name: 'Feed Pressure',   unit: 'barg',  nominal: 8.5, min: 5,   max: 15,  warnLow: 6.5, warnHigh: 11,  dangerLow: 5.5, dangerHigh: 13  },
  { id: 'FI-101', name: 'Feed Flow Rate',  unit: 'kg/h',  nominal: 1200,min: 800, max: 1600,warnLow: 900, warnHigh: 1450,dangerLow: 850, dangerHigh: 1500 },
  { id: 'AI-101', name: 'Reactor pH',      unit: 'pH',    nominal: 7.2, min: 4,   max: 10,  warnLow: 6.5, warnHigh: 8.0, dangerLow: 6.0, dangerHigh: 8.5  },
  { id: 'LI-101', name: 'Tank Level',      unit: '%',     nominal: 65,  min: 0,   max: 100, warnLow: 20,  warnHigh: 85,  dangerLow: 10,  dangerHigh: 95   },
  { id: 'TI-201', name: 'Condenser Out',   unit: '°C',   nominal: 45,  min: 30,  max: 80,  warnLow: 35,  warnHigh: 60,  dangerLow: 32,  dangerHigh: 70   },
  { id: 'PI-201', name: 'Column Pressure', unit: 'barg',  nominal: 3.2, min: 1,   max: 8,   warnLow: 2.0, warnHigh: 5.0, dangerLow: 1.5, dangerHigh: 6.5  },
];

export const EQUIPMENT_LIST = [
  { id: 'P-101',  name: 'Feed Pump A',        type: 'pump',           area: 'Utilities'     },
  { id: 'P-102',  name: 'Feed Pump B',        type: 'pump',           area: 'Utilities'     },
  { id: 'R-101',  name: 'Reactor A',          type: 'reactor',        area: 'Reaction'      },
  { id: 'R-102',  name: 'Reactor B',          type: 'reactor',        area: 'Reaction'      },
  { id: 'HE-101', name: 'Feed Preheater',     type: 'heat_exchanger', area: 'Heat Transfer' },
  { id: 'V-101',  name: 'Feed Control Valve', type: 'valve',          area: 'Feed'          },
  { id: 'C-101',  name: 'Distillation Col.',  type: 'column',         area: 'Separation'    },
  { id: 'K-101',  name: 'Compressor',         type: 'compressor',     area: 'Utilities'     },
];

export function useRealTimeData() {
  const [snapshot, setSnapshot]   = useState(null);
  const [history, setHistory]     = useState([]);
  const [alarms, setAlarms]       = useState([]);
  const [isPaused, setIsPaused]   = useState(false);
  const [error, setError]         = useState(null);
  const intervalRef = useRef(null);

  const tick = useCallback(async () => {
    try {
      // Fetch all data from API in parallel
      const [snap, kpis, equip, alarmData] = await Promise.all([
        fetchSnapshot(),
        fetchKPIs(),
        fetchEquipment(),
        fetchAlarms(),
      ]);

      // Build tags object from snapshot (UNIT-01 data)
      const unit01 = snap.units.find(u => u.unit_id === 'UNIT-01') || {};
      const unit02 = snap.units.find(u => u.unit_id === 'UNIT-02') || {};

      const tags = {
        'TI-101': unit01.temperature,
        'TI-102': unit02.temperature,
        'PI-101': unit01.pressure,
        'FI-101': unit01.flowrate,
        'AI-101': unit01.ph,
        'LI-101': unit01.tank_level,
        'TI-201': unit01.temperature ? unit01.temperature * 0.24 : 45,
        'PI-201': unit01.pressure   ? unit01.pressure * 0.38   : 3.2,
      };

      // Build equipment status from API
      const equipment = {};
      equip.equipment.forEach(eq => {
        equipment[eq.id] = eq.status;
      });

      const newSnapshot = {
        tags,
        equipment,
        kpis: {
          yield:        kpis.yield,
          throughput:   kpis.throughput,
          energyPerTon: kpis.energyPerTon,
          oee:          kpis.oee,
        },
        timestamp: new Date(),
      };

      setSnapshot(newSnapshot);

      // Update history ring buffer
      setHistory(prev => {
        const entry = { timestamp: newSnapshot.timestamp, ...tags };
        const next  = [...prev, entry];
        return next.length > 60 ? next.slice(-60) : next;
      });

      // Update alarms
      setAlarms(alarmData.alarms.map(a => ({ ...a, acked: false })));

      setError(null);
    } catch (err) {
      console.error('API fetch error:', err);
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    tick();
    if (!isPaused) {
      intervalRef.current = setInterval(tick, TICK_MS);
    }
    return () => clearInterval(intervalRef.current);
  }, [isPaused, tick]);

  const ackAlarm = useCallback((alarmId) => {
    setAlarms(prev => prev.map(a => a.id === alarmId ? { ...a, acked: true } : a));
  }, []);

  const ackAllAlarms = useCallback(() => {
    setAlarms(prev => prev.map(a => ({ ...a, acked: true })));
  }, []);

  return {
    snapshot,
    history,
    alarms,
    isPaused,
    setIsPaused,
    ackAlarm,
    ackAllAlarms,
    error,
    tagDefs:   PROCESS_TAGS,
    equipDefs: EQUIPMENT_LIST,
  };
}
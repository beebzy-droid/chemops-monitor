import time
import random
import numpy as np
from sqlalchemy import create_engine, text
from datetime import datetime

# ─── Database connection ───────────────────────────────────
DB_USER     = "postgres"
DB_PASSWORD = "admin123"    # ← change to your password
DB_HOST     = "localhost"
DB_PORT     = "5432"
DB_NAME     = "chemical_plant"

engine = create_engine(
    f"postgresql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
)

# ─── Configuration ────────────────────────────────────────
TICK_SECONDS = 5
UNITS        = ['UNIT-01', 'UNIT-02', 'UNIT-03']

# ─── Helper: get shift ────────────────────────────────────
def get_shift(hour):
    if 6 <= hour < 14:  return 'Morning'
    if 14 <= hour < 22: return 'Afternoon'
    return 'Night'

# ─── Helper: clamp ────────────────────────────────────────
def clamp(val, lo, hi):
    return max(lo, min(hi, val))

# ─── State: maintain previous values per unit ─────────────
state = {}
for unit in UNITS:
    state[unit] = {
        'temperature': 185.0,
        'pressure':    8.5,
        'flowrate':    1200.0,
        'ph':          7.2,
        'tank_level':  65.0,
        'energy_kwh':  450.0,
    }

# ─── Generate next reading (random walk with mean reversion)
def next_reading(unit):
    s        = state[unit]
    nominals = {'temperature': 185, 'pressure': 8.5, 'flowrate': 1200,
                'ph': 7.2, 'tank_level': 65, 'energy_kwh': 450}
    drifts   = {'temperature': 1.5, 'pressure': 0.15, 'flowrate': 20,
                'ph': 0.08, 'tank_level': 1.0, 'energy_kwh': 8}
    limits   = {'temperature': (150, 220), 'pressure': (5, 15),
                'flowrate': (800, 1600), 'ph': (4, 10),
                'tank_level': (0, 100),  'energy_kwh': (300, 700)}

    for sensor in s:
        drift  = np.random.normal(0, drifts[sensor])
        revert = (nominals[sensor] - s[sensor]) * 0.05
        s[sensor] = clamp(s[sensor] + drift + revert,
                          limits[sensor][0], limits[sensor][1])

    # Random fault injection (2% chance)
    if random.random() < 0.02:
        if random.random() < 0.5:
            s['temperature'] = random.choice([
                random.uniform(150, 158),
                random.uniform(212, 220)
            ])
        else:
            s['pressure'] = random.choice([
                random.uniform(5, 5.8),
                random.uniform(12, 15)
            ])

    return {k: round(v, 2) for k, v in s.items()}

# ─── Detect anomalies ─────────────────────────────────────
def detect_anomalies(reading):
    is_temp_anomaly     = reading['temperature'] < 158 or reading['temperature'] > 212
    is_pressure_anomaly = reading['pressure']    < 5.8 or reading['pressure']    > 12
    is_fault            = is_temp_anomaly or is_pressure_anomaly
    return is_temp_anomaly, is_pressure_anomaly, is_fault

# ─── Main loop ────────────────────────────────────────────
print("=" * 55)
print("LIVE DATA INJECTOR — Chemical Plant")
print("=" * 55)
print(f"Injecting new readings every {TICK_SECONDS}s")
print("Press Ctrl+C to stop\n")

tick_count = 0

try:
    while True:
        now   = datetime.now()
        shift = get_shift(now.hour)
        rows  = []

        for unit in UNITS:
            r = next_reading(unit)
            ta, pa, fault = detect_anomalies(r)
            rows.append({
                'timestamp':            now,
                'unit_id':              unit,
                'shift':                shift,
                'temperature':          r['temperature'],
                'pressure':             r['pressure'],
                'flowrate':             r['flowrate'],
                'ph':                   r['ph'],
                'tank_level':           r['tank_level'],
                'energy_kwh':           r['energy_kwh'],
                'temp_rolling_avg':     r['temperature'],
                'pressure_rolling_avg': r['pressure'],
                'flowrate_rolling_avg': r['flowrate'],
                'temp_roc':             0,
                'pressure_roc':         0,
                'is_temp_anomaly':      ta,
                'is_pressure_anomaly':  pa,
                'is_fault':             fault,
                'hour':                 now.hour,
                'day_of_week':          now.weekday(),
                'month':                now.month,
            })

        # Insert into database
        with engine.connect() as conn:
            for row in rows:
                conn.execute(text("""
                    INSERT INTO sensor_readings_processed (
                        timestamp, unit_id, shift,
                        temperature, pressure, flowrate, ph, tank_level, energy_kwh,
                        temp_rolling_avg, pressure_rolling_avg, flowrate_rolling_avg,
                        temp_roc, pressure_roc,
                        is_temp_anomaly, is_pressure_anomaly, is_fault,
                        hour, day_of_week, month
                    ) VALUES (
                        :timestamp, :unit_id, :shift,
                        :temperature, :pressure, :flowrate, :ph, :tank_level, :energy_kwh,
                        :temp_rolling_avg, :pressure_rolling_avg, :flowrate_rolling_avg,
                        :temp_roc, :pressure_roc,
                        :is_temp_anomaly, :is_pressure_anomaly, :is_fault,
                        :hour, :day_of_week, :month
                    )
                """), row)
            conn.commit()

        tick_count += 1
        fault_str = " ⚠ FAULT" if any(r['is_fault'] for r in rows) else ""
        print(f"Tick {tick_count:4d} | {now.strftime('%H:%M:%S')} | "
              f"U1 T:{rows[0]['temperature']:.1f}°C P:{rows[0]['pressure']:.2f} "
              f"U2 T:{rows[1]['temperature']:.1f}°C "
              f"U3 T:{rows[2]['temperature']:.1f}°C{fault_str}")

        time.sleep(TICK_SECONDS)

except KeyboardInterrupt:
    print(f"\n\nStopped after {tick_count} ticks ({tick_count*3} rows injected)")
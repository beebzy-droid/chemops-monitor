from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, text
from datetime import datetime, timedelta
import random
import os

# ─── Database connection ───────────────────────────────────
# Reads from environment variable when deployed,
# falls back to local when running locally
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://postgres:admin123@localhost:5432/chemical_plant"
)

engine = create_engine(DATABASE_URL)

# ─── Create FastAPI app ────────────────────────────────────
app = FastAPI(
    title       = "ChemOps Monitor API",
    description = "Real-time chemical plant monitoring backend",
    version     = "1.0.0"
)

# ─── Allow React to access the API (CORS) ──────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins     = ["*"],   # allow any frontend
    allow_credentials = True,
    allow_methods     = ["*"],
    allow_headers     = ["*"],
)

# ═══════════════════════════════════════════════════════════
# Root endpoint — health check
# ═══════════════════════════════════════════════════════════
@app.get("/")
def root():
    return {
        "status":  "online",
        "service": "ChemOps Monitor API",
        "version": "1.0.0"
    }

# ═══════════════════════════════════════════════════════════
# GET /api/snapshot — latest sensor values
# ═══════════════════════════════════════════════════════════
@app.get("/api/snapshot")
def get_snapshot():
    """Returns the most recent sensor readings for all units."""
    query = text("""
        SELECT DISTINCT ON (unit_id)
            timestamp, unit_id, shift,
            temperature, pressure, flowrate, ph, tank_level, energy_kwh,
            is_fault
        FROM sensor_readings_processed
        ORDER BY unit_id, timestamp DESC
    """)
    with engine.connect() as conn:
        result = conn.execute(query).fetchall()

    snapshot = {
        "timestamp": datetime.now().isoformat(),
        "tags": {},
        "units": []
    }

    for row in result:
        unit_data = {
            "unit_id":     row.unit_id,
            "shift":       row.shift,
            "temperature": float(row.temperature) if row.temperature else None,
            "pressure":    float(row.pressure)    if row.pressure    else None,
            "flowrate":    float(row.flowrate)    if row.flowrate    else None,
            "ph":          float(row.ph)          if row.ph          else None,
            "tank_level":  float(row.tank_level)  if row.tank_level  else None,
            "energy_kwh":  float(row.energy_kwh)  if row.energy_kwh  else None,
            "is_fault":    bool(row.is_fault),
        }
        snapshot["units"].append(unit_data)

        if row.unit_id == "UNIT-01":
            snapshot["tags"] = {
                "TI-101": unit_data["temperature"],
                "PI-101": unit_data["pressure"],
                "FI-101": unit_data["flowrate"],
                "AI-101": unit_data["ph"],
                "LI-101": unit_data["tank_level"],
            }

    return snapshot

# ═══════════════════════════════════════════════════════════
# GET /api/kpis — today's KPI summary
# ═══════════════════════════════════════════════════════════
@app.get("/api/kpis")
def get_kpis():
    """Returns latest KPIs averaged across all units."""
    with engine.connect() as conn:
        oee_result = conn.execute(text("""
            SELECT AVG(oee) as oee, AVG(availability) as availability,
                   AVG(performance) as performance, AVG(quality) as quality
            FROM kpi_oee
            WHERE date = (SELECT MAX(date) FROM kpi_oee)
        """)).fetchone()

        yield_result = conn.execute(text("""
            SELECT AVG(yield_pct) as yield_pct, AVG(actual_output) as throughput
            FROM kpi_yield
            WHERE date = (SELECT MAX(date) FROM kpi_yield)
        """)).fetchone()

        defect_result = conn.execute(text("""
            SELECT AVG(defect_pct) as defect_pct
            FROM kpi_defects
            WHERE date = (SELECT MAX(date) FROM kpi_defects)
        """)).fetchone()

    return {
        "yield":        round(float(yield_result.yield_pct), 1),
        "throughput":   round(float(yield_result.throughput), 0),
        "energyPerTon": round(2.8 + random.uniform(-0.2, 0.2), 2),
        "oee":          round(float(oee_result.oee) * 100, 1),
        "availability": round(float(oee_result.availability) * 100, 1),
        "performance":  round(float(oee_result.performance) * 100, 1),
        "quality":      round(float(oee_result.quality) * 100, 1),
        "defectPct":    round(float(defect_result.defect_pct), 2),
    }

# ═══════════════════════════════════════════════════════════
# GET /api/equipment — equipment status
# ═══════════════════════════════════════════════════════════
@app.get("/api/equipment")
def get_equipment():
    """Returns equipment status. Generates synthetic status based on faults."""
    equipment = [
        {"id": "P-101",  "name": "Feed Pump A",       "type": "pump"},
        {"id": "P-102",  "name": "Feed Pump B",       "type": "pump"},
        {"id": "R-101",  "name": "Reactor A",         "type": "reactor"},
        {"id": "R-102",  "name": "Reactor B",         "type": "reactor"},
        {"id": "HE-101", "name": "Feed Preheater",    "type": "heat_exchanger"},
        {"id": "V-101",  "name": "Feed Ctrl Valve",   "type": "valve"},
        {"id": "C-101",  "name": "Distillation Col.", "type": "column"},
        {"id": "K-101",  "name": "Compressor",        "type": "compressor"},
    ]

    with engine.connect() as conn:
        recent_faults = conn.execute(text("""
            SELECT COUNT(*) as fault_count
            FROM sensor_readings_processed
            WHERE is_fault = TRUE
            AND timestamp > NOW() - INTERVAL '24 hours'
        """)).scalar()

    for eq in equipment:
        rand = random.random()
        if recent_faults and recent_faults > 5 and rand < 0.05:
            eq["status"] = "FAULT"
        elif rand < 0.15:
            eq["status"] = "STANDBY"
        else:
            eq["status"] = "RUNNING"

    return {"equipment": equipment, "fault_count_24h": int(recent_faults or 0)}

# ═══════════════════════════════════════════════════════════
# GET /api/alarms — active alarms
# ═══════════════════════════════════════════════════════════
@app.get("/api/alarms")
def get_alarms():
    """Returns recent fault events as active alarms."""
    query = text("""
        SELECT timestamp, unit_id, temperature, pressure,
               is_temp_anomaly, is_pressure_anomaly
        FROM sensor_readings_processed
        WHERE is_fault = TRUE
        ORDER BY timestamp DESC
        LIMIT 10
    """)
    with engine.connect() as conn:
        result = conn.execute(query).fetchall()

    alarms = []
    for row in result:
        if row.is_temp_anomaly:
            alarms.append({
                "id":        f"TEMP-{row.unit_id}-{row.timestamp.isoformat()}",
                "tagId":     f"TI-{row.unit_id[-2:]}",
                "tagName":   f"{row.unit_id} Temperature",
                "severity":  "DANGER" if row.temperature > 210 or row.temperature < 160 else "WARNING",
                "message":   f"Temperature anomaly: {row.temperature}°C",
                "value":     float(row.temperature),
                "unit":      "°C",
                "timestamp": row.timestamp.isoformat(),
            })
        if row.is_pressure_anomaly:
            alarms.append({
                "id":        f"PRES-{row.unit_id}-{row.timestamp.isoformat()}",
                "tagId":     f"PI-{row.unit_id[-2:]}",
                "tagName":   f"{row.unit_id} Pressure",
                "severity":  "DANGER" if row.pressure > 12 or row.pressure < 6 else "WARNING",
                "message":   f"Pressure anomaly: {row.pressure} barg",
                "value":     float(row.pressure),
                "unit":      "barg",
                "timestamp": row.timestamp.isoformat(),
            })

    return {"alarms": alarms[:5], "total_count": len(alarms)}

# ═══════════════════════════════════════════════════════════
# GET /api/history — trend data
# ═══════════════════════════════════════════════════════════
@app.get("/api/history")
def get_history(tag: str = "TI-101", limit: int = 60):
    """Returns the last N readings for a tag for trend charts."""
    tag_to_column = {
        "TI-101": ("temperature", "UNIT-01"),
        "TI-102": ("temperature", "UNIT-02"),
        "PI-101": ("pressure",    "UNIT-01"),
        "FI-101": ("flowrate",    "UNIT-01"),
        "AI-101": ("ph",          "UNIT-01"),
        "LI-101": ("tank_level",  "UNIT-01"),
    }

    if tag not in tag_to_column:
        return {"error": "Unknown tag", "valid_tags": list(tag_to_column.keys())}

    column, unit = tag_to_column[tag]

    query = text(f"""
        SELECT timestamp, {column} as value
        FROM sensor_readings_processed
        WHERE unit_id = :unit
        ORDER BY timestamp DESC
        LIMIT :limit
    """)
    with engine.connect() as conn:
        result = conn.execute(query, {"unit": unit, "limit": limit}).fetchall()

    history = [
        {
            "timestamp": row.timestamp.isoformat(),
            "value":     float(row.value) if row.value else None
        }
        for row in reversed(result)
    ]

    return {"tag": tag, "history": history}
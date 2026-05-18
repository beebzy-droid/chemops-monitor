import pandas as pd
import os
from sqlalchemy import create_engine, text
import time

# ─── LOCAL database ───────────────────────────────────────
LOCAL_URL = os.getenv(
    "LOCAL_DATABASE_URL",
    "postgresql://postgres:CHANGE_ME@localhost:5432/chemical_plant"
)

# ─── CLOUD database (Neon) ────────────────────────────────
CLOUD_URL = os.getenv("CLOUD_DATABASE_URL")

if not CLOUD_URL:
    raise ValueError(
        "Please set CLOUD_DATABASE_URL environment variable.\n"
        "Run: set CLOUD_DATABASE_URL=postgresql://your-connection-string"
    )

local_engine = create_engine(LOCAL_URL)
cloud_engine = create_engine(CLOUD_URL)

TABLES = [
    'sensor_readings',
    'sensor_readings_processed',
    'kpi_oee',
    'kpi_yield',
    'kpi_downtime',
    'kpi_defects',
]

CHUNK = 5000

for table in TABLES:
    print(f"\n📤 Uploading {table}...")
    start = time.time()

    # Read from local
    df = pd.read_sql(f"SELECT * FROM {table}", local_engine)
    print(f"  Local rows: {len(df):,}")

    # Drop auto-generated columns
    cols_to_drop = [c for c in ['id', 'created_at'] if c in df.columns]
    df = df.drop(columns=cols_to_drop)

    # Clear cloud table first
    with cloud_engine.connect() as conn:
        conn.execute(text(f"TRUNCATE TABLE {table} RESTART IDENTITY"))
        conn.commit()

    # Upload in chunks
    total = len(df)
    for i in range(0, total, CHUNK):
        chunk = df.iloc[i:i+CHUNK]
        chunk.to_sql(
            table, cloud_engine,
            if_exists = 'append',
            index     = False,
        )
        pct = min(100, round((i+CHUNK)/total*100))
        print(f"  Progress: {pct}% ({min(i+CHUNK, total):,}/{total:,})")

    elapsed = round(time.time() - start, 1)
    print(f"  ✅ Done in {elapsed}s")

print("\n🎉 ALL DATA UPLOADED TO CLOUD!")
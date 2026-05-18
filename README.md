# 🏭 ChemOps Monitor
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Python](https://img.shields.io/badge/Python-3.x-blue.svg)
![React](https://img.shields.io/badge/React-19-61DAFB.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688.svg)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-336791.svg)
![Status](https://img.shields.io/badge/Status-Active-brightgreen.svg)

### Real-Time Chemical Plant Performance Monitoring System

A full-stack industrial monitoring solution simulating a Phenol Synthesis Plant with real-time sensor data, KPI calculation, alarm management, and live dashboards. Built end-to-end with PostgreSQL, FastAPI, React, and Python.

---

## 🎯 Project Overview
ChemOps Monitor is a complete data engineering and monitoring system covering data generation, ETL processing, KPI calculation, root cause analysis, and real-time visualization. The system processes 314,499+ sensor readings across 3 plant units and 3 shifts, calculates 4 core manufacturing KPIs, and serves live data to both a React operator dashboard and a Tableau analytics dashboard.

### 🔗 Project History
This repository unifies **two complementary projects** built sequentially and now integrated into one full-stack system:

1. **Real-Time React Dashboard** — A browser-based operator dashboard inspired by industrial SCADA systems, originally built with a JavaScript data simulator and live-updating gauges, alarms, and trend charts.

2. **Python + PostgreSQL + Tableau Pipeline** — A full data engineering pipeline covering synthetic data generation, ETL with feature engineering, KPI calculation, statistical root cause analysis (correlation, SPC, Pareto), and BI dashboarding.

The two were merged through a **FastAPI backend layer** — the React dashboard now consumes real data from the PostgreSQL database via REST endpoints, while the Python pipeline continues to power the Tableau analytics views. Both dashboards operate on the same underlying data, giving operators a real-time view and managers a historical analytics view.

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Database** | PostgreSQL 18 (local) / Neon (cloud) |
| **Backend** | FastAPI + SQLAlchemy + psycopg2 |
| **Data Processing** | Python + Pandas + NumPy |
| **Analysis** | Matplotlib + Seaborn + SciPy |
| **Frontend** | React 19 + Vite + Tailwind v4 + Recharts |
| **BI Dashboard** | Tableau Public |
| **Deployment** | Render (backend) + Vercel (frontend) + Neon (DB) |
| **Version Control** | Git + GitHub |

## 🚀 Live Demo

🌐 **[Live Dashboard →](https://chemops-monitor.vercel.app)**

📡 **[Live API →](https://chemops-monitor-api.onrender.com)**

📚 **[Interactive API Docs →](https://chemops-monitor-api.onrender.com/docs)**

> ⚠️ **First load takes ~30–60 seconds** while the free-tier backend wakes up. After the first request, the dashboard updates in real-time.

## 📈 Key Results
- **314,499** sensor readings generated and processed
- **OEE: 71.4%** — identified Performance as the weak link
- **Defect Rate: 2.47%** — above 2% target, July worst month
- **MTBF: 330 min** — equipment runs ~5.5 hrs between failures
- **8/8 UAT tests passed** — fully validated pipeline
- All database queries execute in under 40ms

## 🔍 Key Findings
- Pressure is the #1 sensor variable correlated with plant faults (+0.06)
- Temperature is involved in 73% of all fault events
- July had the highest fault rate at 2.9% — suggesting a seasonal effect
- Performance (75%) is dragging OEE below the 85% target

## 💼 Business Impact

| Metric | Value | Business Meaning |
|---|---|---|
| Data processed | 314,499+ sensor readings | Full plant visibility across all units and shifts |
| Live update speed | Every 5 seconds | Operators see problems as they happen |
| API response time | <40ms all endpoints | Production-grade performance |
| OEE visibility | 71.4% measured | Quantified the 13.6% gap to 85% target |
| UAT tests passed | 8/8 | Fully validated end-to-end pipeline |
| Deployment architecture | 3 cloud services | Enterprise-grade scalability |
| Dashboard types | 2 (React + Tableau) | Covers both operators and management |

### 💰 Financial Impact Estimate

| Opportunity | Value |
|---|---|
| Real-time fault detection | Reduce mean time to detect (MTTD) from hours to seconds |
| OEE improvement to 85% | +13.6% production throughput on existing assets |
| Alarm management | Prioritized alerts prevent alarm fatigue |
| Remote monitoring | No physical presence needed — dashboard accessible anywhere |

### ✅ System Architecture Highlights

- **React frontend** — Live gauges, alarms, trend charts updating every 5 seconds
- **FastAPI backend** — RESTful API with interactive Swagger documentation
- **PostgreSQL + Neon** — Cloud database with sub-40ms query performance
- **Tableau analytics** — Historical KPI trends for management reporting
- **Full cloud deployment** — Vercel + Render + Neon — zero local infrastructure
- **Unified data layer** — Both dashboards run on the same PostgreSQL database

## 📁 Project Structure

    chemops-monitor/
    ├── backend/         → FastAPI REST API (6 endpoints)
    ├── frontend/        → React real-time dashboard
    ├── etl/             → Python ETL & data generation scripts
    ├── sql/             → PostgreSQL schema definitions
    ├── notebooks/       → Analysis & validation scripts
    ├── dashboard/       → Tableau workbook files
    ├── docs/            → Data dictionary, ETL docs, user guide
    ├── data/            → CSV exports (gitignored)
    ├── requirements.txt → Python dependencies
    ├── Procfile         → Render deployment config
    └── README.md
    
## 📊 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Health check |
| GET | `/api/snapshot` | Latest sensor readings |
| GET | `/api/kpis` | Today's KPI summary |
| GET | `/api/equipment` | Equipment status |
| GET | `/api/alarms` | Active alarms |
| GET | `/api/history?tag=TI-101` | Trend data |
| GET | `/docs` | Interactive API docs |

## 🔬 Pipeline Architecture

    Data Generation → PostgreSQL → ETL Cleaning → Feature Engineering
                                          ↓
                                  KPI Calculation
                                          ↓
                          ┌──────────────┬───────────────┐
                          ↓              ↓               ↓
                     FastAPI API    Tableau BI     Validation
                          ↓
                  React Dashboard

## 🌥️ Cloud Deployment Architecture

    ┌──────────────────────────────────────┐
    │  Vercel — React Frontend             │
    │  https://chemops-monitor.vercel.app  │
    └──────────────┬───────────────────────┘
                   │ HTTPS / fetch every 5s
                   ▼
    ┌──────────────────────────────────────┐
    │  Render — FastAPI Backend            │
    │  https://chemops-monitor-api         │
    │           .onrender.com              │
    └──────────────┬───────────────────────┘
                   │ SQL queries
                   ▼
    ┌──────────────────────────────────────┐
    │  Neon — PostgreSQL Database          │
    │  (Singapore region)                  │
    └──────────────────────────────────────┘

## 📸 Screenshots

### React Real-Time Dashboard
![Dashboard](docs/dashboard_preview.png)

### Statistical Process Control Charts
![SPC](docs/spc_charts.png)

### Pareto Analysis
![Pareto](docs/pareto_analysis.png)

### Correlation Analysis
![Correlation](docs/correlation_analysis.png)

## 📝 Documentation
- [Data Dictionary](docs/data_dictionary.md) — every field explained
- [ETL Documentation](docs/etl_documentation.md) — pipeline reference
- [Dashboard User Guide](docs/dashboard_user_guide.md) — how to use

## 📜 License & Attribution

This project was built and designed by **beebzy-droid**.

Licensed under the [MIT License](LICENSE) — you are free
to use this code but must include attribution linking
back to this repository.

© 2026 beebzy-droid
🔗 https://github.com/beebzy-droid/chemops-monitor
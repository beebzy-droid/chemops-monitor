// ─── API Service — talks to FastAPI backend ──────────────
const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export async function fetchSnapshot() {
  const res = await fetch(`${API_BASE}/api/snapshot`);
  if (!res.ok) throw new Error('Failed to fetch snapshot');
  return res.json();
}

export async function fetchKPIs() {
  const res = await fetch(`${API_BASE}/api/kpis`);
  if (!res.ok) throw new Error('Failed to fetch KPIs');
  return res.json();
}

export async function fetchEquipment() {
  const res = await fetch(`${API_BASE}/api/equipment`);
  if (!res.ok) throw new Error('Failed to fetch equipment');
  return res.json();
}

export async function fetchAlarms() {
  const res = await fetch(`${API_BASE}/api/alarms`);
  if (!res.ok) throw new Error('Failed to fetch alarms');
  return res.json();
}

export async function fetchHistory(tag = 'TI-101', limit = 60) {
  const res = await fetch(`${API_BASE}/api/history?tag=${tag}&limit=${limit}`);
  if (!res.ok) throw new Error('Failed to fetch history');
  return res.json();
}
const API_BASE = 'http://localhost:8007';

export async function fetchPipelineStatus() {
  try {
    const res = await fetch(`${API_BASE}/api/status`);
    if (!res.ok) throw new Error('Failed');
    return await res.json();
  } catch (e) {
    return null;
  }
}

export async function fetchCdcEvents() {
  try {
    const res = await fetch(`${API_BASE}/api/events`);
    if (!res.ok) throw new Error('Failed');
    return await res.json();
  } catch (e) {
    return null;
  }
}

export async function fetchClickhouseMetrics() {
  try {
    const res = await fetch(`${API_BASE}/api/clickhouse`);
    if (!res.ok) throw new Error('Failed');
    return await res.json();
  } catch (e) {
    return null;
  }
}

export async function simulateCdcMutation(orderId, newStatus) {
  try {
    const res = await fetch(`${API_BASE}/api/simulate-cdc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, newStatus })
    });
    if (!res.ok) throw new Error('Failed');
    return await res.json();
  } catch (e) {
    return null;
  }
}

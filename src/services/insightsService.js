/**
 * Generates deterministic rule-based operational insights directly from
 * live application data (clearly labelled as Rule-Based Analytics).
 */
export function generateRuleBasedInsights({ complaints, hotspots, classificationStats, recyclingLogs }) {
  const insights = [];

  // 1. Ward with highest active complaints
  const wardCounts = {};
  for (const c of complaints) {
    if (c.status !== 'Resolved') {
      wardCounts[c.ward] = (wardCounts[c.ward] || 0) + 1;
    }
  }
  const sortedWards = Object.entries(wardCounts).sort((a, b) => b[1] - a[1]);
  if (sortedWards.length > 0) {
    const [topWard, count] = sortedWards[0];
    insights.push({
      id: 'insight-top-ward',
      title: `Highest Open Complaint Density: ${topWard}`,
      detail: `${topWard} currently accounts for ${count} open sanitation complaint${count > 1 ? 's' : ''}. Recommend scheduling an additional afternoon tipper sweep.`,
      severity: count >= 2 ? 'high' : 'medium',
      source: 'Rule-Based Analytics'
    });
  }

  // 2. Most common waste category
  const sortedWaste = [...classificationStats].sort((a, b) => b.count - a.count);
  if (sortedWaste.length > 0) {
    const totalScans = sortedWaste.reduce((s, item) => s + item.count, 0);
    const topWaste = sortedWaste[0];
    const pct = totalScans > 0 ? Math.round((topWaste.count / totalScans) * 100) : 0;
    insights.push({
      id: 'insight-top-waste',
      title: `Dominant Waste Stream: ${topWaste.category} (${pct}%)`,
      detail: `${topWaste.category} leads all logged classifications (${topWaste.count} of ${totalScans} records). Target ward awareness drives toward source segregation for this stream.`,
      severity: 'info',
      source: 'Rule-Based Analytics'
    });
  }

  // 3. Overflowing hotspots requiring immediate dispatch
  const overflowing = hotspots.filter((h) => h.type === 'overflowing' && h.status !== 'Resolved');
  if (overflowing.length > 0) {
    const wards = [...new Set(overflowing.map((h) => h.ward))].join(', ');
    const totalLoad = overflowing.reduce((sum, h) => sum + (h.estimatedLoadKg || 0), 0);
    insights.push({
      id: 'insight-overflow',
      title: `${overflowing.length} Critical Overflowing Hotspot${overflowing.length > 1 ? 's' : ''}`,
      detail: `Active overflow alerts in ${wards} (~${totalLoad} kg estimated load). Priority-1 routing puts these stops first after depot dispatch.`,
      severity: 'high',
      source: 'Rule-Based Analytics'
    });
  }

  // 4. Market & Badanpur/Shakti Nagar frequency recommendation
  const focusHotspots = hotspots.filter(
    (h) => (h.ward === 'Badanpur' || h.ward === 'Shakti Nagar' || h.type === 'market') && h.status !== 'Resolved'
  );
  if (focusHotspots.length > 0) {
    insights.push({
      id: 'insight-frequency',
      title: 'Increase Collection Frequency in Focus Zones',
      detail: `${focusHotspots.length} active collection points in Badanpur, Shakti Nagar, and market corridors show elevated load. Twice-daily morning/evening pickups reduce overflow risk.`,
      severity: 'medium',
      source: 'Rule-Based Analytics'
    });
  }

  // 5. Citizen recycling participation metric
  const totalRecycledKg = recyclingLogs.reduce((sum, r) => sum + Number(r.weightKg || 0), 0);
  insights.push({
    id: 'insight-recycling',
    title: `Community Recycling Momentum: ${totalRecycledKg.toFixed(1)} kg Logged`,
    detail: `Citizens have logged ${recyclingLogs.length} recycling drops across Jabalpur wards, diverting plastic, paper, and e-waste away from Kathonda landfill.`,
    severity: 'positive',
    source: 'Rule-Based Analytics'
  });

  return insights;
}

/**
 * Checks whether the optional Vercel serverless /api/insights endpoint
 * has a server-side LLM key configured (never exposing keys to the browser).
 */
export async function fetchServerAiCapabilities() {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return { serverAiAvailable: false };
    return await res.json();
  } catch {
    return { serverAiAvailable: false };
  }
}

export async function generateOptionalServerAiInsights(summaryPayload) {
  const res = await fetch('/api/insights', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(summaryPayload)
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Server AI insights endpoint unavailable.');
  }
  return data;
}

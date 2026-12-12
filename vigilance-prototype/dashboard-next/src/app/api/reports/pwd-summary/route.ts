import { NextRequest, NextResponse } from 'next/server';
import { getConfiguredFastApiUrl } from '@/lib/backendProxy';
import { getStoredClusters, getStoredStats } from '@/lib/serverStore';
import { getIrcCostEstimate } from '@/lib/irc';

export const dynamic = 'force-dynamic';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams.toString();
  const backendUrl = getConfiguredFastApiUrl();

  if (backendUrl) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 2000);
      const backendRes = await fetch(
        `${backendUrl}/api/reports/pwd-summary${searchParams ? `?${searchParams}` : ''}`,
        { cache: 'no-store', signal: controller.signal }
      );
      clearTimeout(timeout);

      if (backendRes.ok) {
        const buffer = await backendRes.arrayBuffer();
        const contentType = backendRes.headers.get('content-type') || 'text/html; charset=utf-8';
        return new NextResponse(buffer, {
          status: 200,
          headers: {
            'Content-Type': contentType,
            'Content-Disposition':
              backendRes.headers.get('content-disposition') ||
              'inline; filename="Vigilance_PWD_Audit_Summary.html"',
          },
        });
      }
    } catch {
      // Fall back to Next.js report generator
    }
  }

  const clusters = [...getStoredClusters()].sort((a, b) => b.rpi_score - a.rpi_score);
  const stats = getStoredStats();
  const totalBudget = clusters.reduce(
    (sum, cluster) => sum + getIrcCostEstimate(cluster.dominant_type, cluster.detection_count).total,
    0
  );
  const openCount = clusters.filter((c) => c.status === 'open').length;
  const generatedAt = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const rowsHtml = clusters
    .map((cluster, idx) => {
      const irc = getIrcCostEstimate(cluster.dominant_type, cluster.detection_count);
      const sevClass =
        cluster.max_severity === 'critical'
          ? 'sev-critical'
          : cluster.max_severity === 'high'
          ? 'sev-high'
          : 'sev-medium';
      return `<tr>
        <td style="font-family:monospace;font-weight:700;color:#b45309;">#${idx + 1} • WO-${String(cluster.id).padStart(4, '0')}</td>
        <td><strong>${escapeHtml(cluster.road_name)}</strong><br><span style="color:#64748b;font-size:10px;">Near ${escapeHtml(cluster.nearest_poi || 'Corridor Node')} (~${cluster.poi_distance_m}m)</span></td>
        <td style="font-family:monospace;font-size:10px;">${cluster.centroid_lat.toFixed(4)}°N, ${cluster.centroid_lon.toFixed(4)}°E</td>
        <td>${escapeHtml(cluster.dominant_type)} <span class="${sevClass}">(${escapeHtml(cluster.max_severity.toUpperCase())})</span><br><span style="color:#64748b;font-size:10px;">${escapeHtml(irc.spec)}</span></td>
        <td><strong>${cluster.rpi_score.toFixed(1)}</strong> / 100</td>
        <td><strong>₹${irc.total.toLocaleString('en-IN')}</strong><br><span style="color:#64748b;font-size:10px;">${irc.areaStr} @ ${irc.rate}</span></td>
        <td style="font-family:monospace;font-size:10px;text-transform:uppercase;">${escapeHtml(cluster.status)}</td>
      </tr>`;
    })
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>VIGILANCE • Municipal Road Distress Audit Summary (SIH 2026)</title>
  <style>
    @media print { .no-print { display: none !important; } body { background: #fff !important; } }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0f172a; background: #f8fafc; padding: 32px; line-height: 1.5; }
    .container { max-width: 1024px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; padding: 36px; border-radius: 10px; box-shadow: 0 4px 20px rgba(0,0,0,0.04); }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f172a; padding-bottom: 18px; margin-bottom: 24px; gap: 16px; }
    .brand { font-size: 20px; font-weight: 800; letter-spacing: -0.02em; color: #0f172a; }
    .sub { font-size: 11px; font-family: monospace; color: #475569; text-transform: uppercase; letter-spacing: 0.06em; margin-top: 2px; }
    .meta { text-align: right; font-family: monospace; font-size: 11px; color: #475569; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
    .kpi-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
    .kpi-label { font-size: 10px; color: #64748b; text-transform: uppercase; font-family: monospace; }
    .kpi-val { font-size: 18px; font-weight: 800; color: #0f172a; margin-top: 2px; font-variant-numeric: tabular-nums; }
    h2 { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #334155; border-left: 3px solid #d97706; padding-left: 10px; margin: 20px 0 12px; font-family: monospace; }
    table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
    th { text-align: left; background: #0f172a; color: #f8fafc; padding: 10px; font-family: monospace; font-size: 10px; text-transform: uppercase; letter-spacing: 0.04em; }
    td { padding: 10px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
    tr:nth-child(even) td { background: #f8fafc; }
    .sev-critical { color: #b91c1c; font-weight: 700; font-size: 10px; }
    .sev-high { color: #b45309; font-weight: 700; font-size: 10px; }
    .sev-medium { color: #475569; font-weight: 700; font-size: 10px; }
    .note { margin-top: 20px; padding: 12px; background: #fffbeb; border: 1px solid #fde68a; border-radius: 6px; font-size: 11px; color: #78350f; }
    .footer { margin-top: 24px; padding-top: 14px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; font-size: 10px; color: #64748b; font-family: monospace; }
    .print-btn { background: #0f172a; color: #ffffff; border: none; padding: 8px 14px; border-radius: 6px; font-family: monospace; font-size: 12px; font-weight: 700; cursor: pointer; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div>
        <div class="brand">VIGILANCE • MUNICIPAL AUDIT SUMMARY</div>
        <div class="sub">Urban Road Distress Telemetry & Indicative IRC Remediation Plan</div>
      </div>
      <div class="meta">
        <div>Date: ${generatedAt}</div>
        <div>SIH26124 Prototype Dataset</div>
        <div style="margin-top:8px;">
          <button onclick="window.print()" class="print-btn no-print">Print / Save PDF</button>
        </div>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Deduplicated Clusters</div>
        <div class="kpi-val">${clusters.length} Sites</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Raw Detections</div>
        <div class="kpi-val">${stats.total_detections} Ingests</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Open Dispatch Queue</div>
        <div class="kpi-val">${openCount} Pending</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Indicative IRC Est.</div>
        <div class="kpi-val">₹${totalBudget.toLocaleString('en-IN')}</div>
      </div>
    </div>

    <h2>Prioritized Work-Order Allocation (Sorted by RPI Score)</h2>
    <table>
      <thead>
        <tr>
          <th>Work Order</th>
          <th>Road Corridor & Nearby POI</th>
          <th>Coordinates (WGS84)</th>
          <th>Classification & Spec</th>
          <th>RPI</th>
          <th>Indicative Cost</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <div class="note">
      <strong>Prototype Methodology Note:</strong> Remediation unit rates follow indicative IRC SP:20 (Bituminous Mastic Asphalt) and IRC 82-2015 benchmarks. Data reflects active clusters in the Vigilance spatial cluster store at report generation time.
    </div>

    <div class="footer">
      <span>Generated by VIGILANCE Spatial Intelligence Platform (SIH 2026)</span>
      <span>15m Haversine Deduplication • Weighted 4-Factor RPI</span>
    </div>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Disposition': 'inline; filename="Vigilance_PWD_Audit_Summary.html"',
    },
  });
}

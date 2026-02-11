// Overview.jsx
import React, { useMemo, useState } from "react";
import "./Overview.css";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Legend,
} from "recharts";

/**
 * Overview page (responsive)
 * - Unique namespace: ovrx-*
 * - Breadcrumb + Back button: "Main Dashboard > Overview"
 * - Search by ID/Name (place)
 * - Region filter (Serbia districts/cities)
 * - Time range filter: 7/30/90/1y/All time
 * - Regional Heat Map toggles (Disputes / Transfers / Processing)
 * - Monthly trends + hover tooltips
 * - Two bar charts w/ hover tooltips
 *
 * Props:
 *  - onBack?: () => void
 */
export default function Overview({ onBack }) {
  const [ovrxQuery, setOvrxQuery] = useState("");
  const [ovrxRegion, setOvrxRegion] = useState("All Regions");
  const [ovrxRange, setOvrxRange] = useState("Last 30 days");
  const [ovrxHeatMode, setOvrxHeatMode] = useState("Processing"); // "Disputes" | "Transfers" | "Processing"

  const OVRX_REGION_OPTIONS = useMemo(
    () => [
      "All Regions",
      // Reference-image districts / key areas
      "Belgrade",
      "Vojvodina",
      "Šumadija",
      "Kolubara",
      "Zlatibor",
      "Podunavlje",
      "Braničevo",
      "Nišava",
      "Jablanica",
      "Pčinja",
      // Extra Serbia districts (practical list)
      "Mačva",
      "Moravica",
      "Raška",
      "Rasina",
      "Pomoravlje",
      "Bor",
      "Zaječar",
      "Toplica",
      "Pirot",
      // Vojvodina districts
      "Srem",
      "South Bačka",
      "North Bačka",
      "West Bačka",
      "North Banat",
      "Central Banat",
      "South Banat",
    ],
    []
  );

  // Bubble points positioned to visually resemble the reference layout
  const OVRX_MAP_POINTS = useMemo(
    () => [
      { id: "VOJ", name: "Vojvodina", region: "Vojvodina", x: 52, y: 18, disputes: 88, transfers: 160, processing: 120 },
      { id: "BG", name: "Belgrade", region: "Belgrade", x: 52, y: 43, disputes: 140, transfers: 260, processing: 210 },
      { id: "BRN", name: "Braničevo", region: "Braničevo", x: 72, y: 41, disputes: 110, transfers: 190, processing: 170 },
      { id: "POD", name: "Podunavlje", region: "Podunavlje", x: 63, y: 47, disputes: 72, transfers: 140, processing: 105 },
      { id: "SUM", name: "Šumadija", region: "Šumadija", x: 44, y: 55, disputes: 64, transfers: 118, processing: 96 },
      { id: "KOL", name: "Kolubara", region: "Kolubara", x: 30, y: 52, disputes: 58, transfers: 95, processing: 70 },
      { id: "ZLA", name: "Zlatibor", region: "Zlatibor", x: 22, y: 62, disputes: 76, transfers: 88, processing: 92 },
      { id: "NIS", name: "Nišava", region: "Nišava", x: 66, y: 64, disputes: 102, transfers: 120, processing: 140 },
      { id: "JAB", name: "Jablanica", region: "Jablanica", x: 56, y: 78, disputes: 86, transfers: 90, processing: 110 },
      { id: "PCN", name: "Pčinja", region: "Pčinja", x: 70, y: 86, disputes: 92, transfers: 105, processing: 130 },
    ],
    []
  );

  // Mock DB so filters truly affect totals & charts
  const OVRX_EVENTS_DB = useMemo(() => {
    const today = new Date();
    const daysBack = 540; // ~18 months
    const items = [];
    const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

    for (let i = 0; i < 2200; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - rand(0, daysBack));
      const p = OVRX_MAP_POINTS[rand(0, OVRX_MAP_POINTS.length - 1)];
      const typeRoll = rand(1, 100);
      const type = typeRoll <= 24 ? "dispute" : typeRoll <= 68 ? "transfer" : "mortgage";
      const processingMs = rand(600, 5200);

      items.push({
        id: `${p.id}-${String(i).padStart(4, "0")}`,
        place: p.name,
        region: p.region,
        type,
        createdAt: d.toISOString(),
        processingMs,
      });
    }
    return items;
  }, [OVRX_MAP_POINTS]);

  const ovrxRangeStart = useMemo(() => {
    const now = new Date();
    if (ovrxRange === "Last 7 days") {
      const d = new Date(now); d.setDate(now.getDate() - 7); return d;
    }
    if (ovrxRange === "Last 30 days") {
      const d = new Date(now); d.setDate(now.getDate() - 30); return d;
    }
    if (ovrxRange === "Last 90 days") {
      const d = new Date(now); d.setDate(now.getDate() - 90); return d;
    }
    if (ovrxRange === "Last year") {
      const d = new Date(now); d.setFullYear(now.getFullYear() - 1); return d;
    }
    return null; // All time
  }, [ovrxRange]);

  const ovrxFilteredEvents = useMemo(() => {
    const q = ovrxQuery.trim().toLowerCase();
    return OVRX_EVENTS_DB.filter((e) => {
      const t = new Date(e.createdAt);
      if (ovrxRangeStart && t < ovrxRangeStart) return false;
      if (ovrxRegion !== "All Regions" && e.region !== ovrxRegion) return false;
      if (!q) return true;
      return (
        e.id.toLowerCase().includes(q) ||
        e.place.toLowerCase().includes(q) ||
        e.region.toLowerCase().includes(q)
      );
    });
  }, [OVRX_EVENTS_DB, ovrxQuery, ovrxRegion, ovrxRangeStart]);

  const ovrxKpis = useMemo(() => {
    const disputes = ovrxFilteredEvents.filter((e) => e.type === "dispute").length;
    const transfers = ovrxFilteredEvents.filter((e) => e.type === "transfer").length;
    const mortgages = ovrxFilteredEvents.filter((e) => e.type === "mortgage").length;

    const totalParcelsBase = 1758000;
    const days = ovrxRangeStart ? ovrxDaysBetween(new Date(), ovrxRangeStart) : 540;
    const parcels =
      ovrxRange === "All time"
        ? totalParcelsBase
        : Math.max(250000, totalParcelsBase - Math.floor((540 - days) * 900));

    const todayStr = new Date().toDateString();
    const txToday = ovrxFilteredEvents.filter(
      (e) => new Date(e.createdAt).toDateString() === todayStr
    ).length;

    const avgValidation =
      ovrxFilteredEvents.length === 0
        ? 0
        : ovrxFilteredEvents.reduce((a, b) => a + b.processingMs, 0) /
          ovrxFilteredEvents.length /
          1000;

    return {
      activeDisputes: disputes,
      pendingTransfers: transfers,
      activeMortgages: mortgages,
      totalParcels: parcels,
      txToday,
      avgValidationSec: avgValidation,
      activeNodes: 24,
      uptime: 99.97,
    };
  }, [ovrxFilteredEvents, ovrxRange, ovrxRangeStart]);

  const ovrxHeatPoints = useMemo(() => {
    const placeAgg = new Map();
    for (const p of OVRX_MAP_POINTS) {
      placeAgg.set(p.name, { disputes: 0, transfers: 0, processing: 0, count: 0 });
    }

    for (const e of ovrxFilteredEvents) {
      const agg = placeAgg.get(e.place);
      if (!agg) continue;
      if (e.type === "dispute") agg.disputes += 1;
      if (e.type === "transfer") agg.transfers += 1;
      agg.processing += e.processingMs / 1000;
      agg.count += 1;
    }

    const metricKey =
      ovrxHeatMode === "Disputes"
        ? "disputes"
        : ovrxHeatMode === "Transfers"
        ? "transfers"
        : "processing";

    const computed = OVRX_MAP_POINTS.map((p) => {
      const agg = placeAgg.get(p.name) || { disputes: 0, transfers: 0, processing: 0, count: 0 };
      const value =
        metricKey === "processing"
          ? agg.count > 0
            ? agg.processing / agg.count
            : 0
          : agg[metricKey];
      return { ...p, value };
    });

    const max = Math.max(1, ...computed.map((c) => c.value));
    return computed.map((c) => ({ ...c, intensity: c.value / max }));
  }, [OVRX_MAP_POINTS, ovrxFilteredEvents, ovrxHeatMode]);

  const ovrxMonthlySeries = useMemo(() => {
    const now = new Date();
    const months = [];
    for (let i = 7; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        key: `${d.getFullYear()}-${d.getMonth()}`,
        label: d.toLocaleString(undefined, { month: "short" }),
        transfers: 0,
        disputes: 0,
        mortgages: 0,
      });
    }

    const bucket = new Map(months.map((m) => [m.key, m]));
    for (const e of ovrxFilteredEvents) {
      const d = new Date(e.createdAt);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const b = bucket.get(key);
      if (!b) continue;
      if (e.type === "transfer") b.transfers += 1;
      if (e.type === "dispute") b.disputes += 1;
      if (e.type === "mortgage") b.mortgages += 1;
    }

    return months;
  }, [ovrxFilteredEvents]);

  const ovrxTransfersByType = useMemo(() => {
    const cats = [
      { type: "Sale", count: 0 },
      { type: "Inheritance", count: 0 },
      { type: "Subdivision", count: 0 },
      { type: "Donation", count: 0 },
    ];
    const transfers = ovrxFilteredEvents.filter((e) => e.type === "transfer");
    for (const t of transfers) {
      const idx = ovrxHashToIndex(t.id, cats.length);
      cats[idx].count += 1;
    }
    return cats;
  }, [ovrxFilteredEvents]);

  const ovrxFraudPrevention = useMemo(() => {
    return ovrxMonthlySeries.map((m) => ({
      month: m.label,
      flagged: Math.max(0, Math.round(m.disputes * 0.08 + m.transfers * 0.03)),
    }));
  }, [ovrxMonthlySeries]);

  const ovrxHandleBack = () => {
    if (typeof onBack === "function") onBack();
    else window.history.back();
  };

  return (
    <div id="ovrx-root" className="ovrx-page">
      {/* Header */}
      <div className="ovrx-topbar">
        <div className="ovrx-titleWrap">
          <button className="ovrx-backBtn" onClick={ovrxHandleBack} aria-label="Back to main dashboard">
            ←
          </button>
          <div>
            <div className="ovrx-breadcrumb">
              <span className="ovrx-bcLink" onClick={ovrxHandleBack} role="button" tabIndex={0}>
                Main Dashboard
              </span>
              <span className="ovrx-bcSep">›</span>
              <span className="ovrx-bcCurrent">Overview</span>
            </div>
            <h1 className="ovrx-title">Registry Overview</h1>
            <p className="ovrx-subtitle">Real-time land registry system monitoring</p>
          </div>
        </div>

        <div className="ovrx-statusPill" title="System Online">
          <span className="ovrx-statusDot" />
          System Online
        </div>
      </div>

      {/* Filters */}
      <div className="ovrx-card ovrx-filters">
        <div className="ovrx-filtersHead">
          <div className="ovrx-filtersLabel">
            <span className="ovrx-filterIcon">⎇</span>
            Filters
          </div>

          <button
            className="ovrx-linkBtn"
            onClick={() => {
              setOvrxQuery("");
              setOvrxRegion("All Regions");
              setOvrxRange("Last 30 days");
            }}
          >
            ✕ Reset filters
          </button>
        </div>

        <div className="ovrx-filterRow">
          <div className="ovrx-inputWrap">
            <span className="ovrx-inputIcon">⌕</span>
            <input
              className="ovrx-input"
              value={ovrxQuery}
              onChange={(e) => setOvrxQuery(e.target.value)}
              placeholder="Search by ID or name..."
            />
          </div>

          <div className="ovrx-selectWrap">
            <select className="ovrx-select" value={ovrxRegion} onChange={(e) => setOvrxRegion(e.target.value)}>
              {OVRX_REGION_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <span className="ovrx-selectCaret">▾</span>
          </div>

          <div className="ovrx-selectWrap">
            <select className="ovrx-select" value={ovrxRange} onChange={(e) => setOvrxRange(e.target.value)}>
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>Last 90 days</option>
              <option>Last year</option>
              <option>All time</option>
            </select>
            <span className="ovrx-selectCaret">▾</span>
          </div>
        </div>
      </div>

      {/* KPI cards */}
      <div className="ovrx-kpiGrid">
        <OvrxKpiCard
          title="Active Disputes"
          value={ovrxFormatInt(ovrxKpis.activeDisputes)}
          delta="-8.2%"
          deltaType="down"
          icon="⚠"
        />
        <OvrxKpiCard
          title="Pending Transfers"
          value={ovrxFormatInt(ovrxKpis.pendingTransfers)}
          delta="+12.5%"
          deltaType="up"
          icon="⇄"
        />
        <OvrxKpiCard
          title="Active Mortgages"
          value={ovrxFormatInt(ovrxKpis.activeMortgages)}
          delta="+5.3%"
          deltaType="up"
          icon="▦"
        />
        <OvrxKpiCard
          title="Total Parcels"
          value={ovrxFormatInt(ovrxKpis.totalParcels)}
          sub="Registered in system"
          icon="⌁"
        />

        <OvrxMiniStat title="Transactions Today" value={ovrxFormatInt(ovrxKpis.txToday)} icon="∿" />
        <OvrxMiniStat title="Avg Validation" value={`${ovrxKpis.avgValidationSec.toFixed(1)}s`} icon="⏱" />
        <OvrxMiniStat title="Active Nodes" value={ovrxFormatInt(ovrxKpis.activeNodes)} icon="🛡" />
        <OvrxMiniStat title="System Uptime" value={`${ovrxKpis.uptime.toFixed(2)}%`} icon="☑" />
      </div>

      {/* Charts row */}
      <div className="ovrx-mainGrid">
        {/* Heat map */}
        <div className="ovrx-card ovrx-heatCard">
          <div className="ovrx-cardHead">
            <h3 className="ovrx-cardTitle">Regional Heat Map</h3>
            <div className="ovrx-tabs">
              {["Disputes", "Transfers", "Processing"].map((t) => (
                <button
                  key={t}
                  className={`ovrx-tab ${ovrxHeatMode === t ? "ovrx-is-active" : ""}`}
                  onClick={() => setOvrxHeatMode(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="ovrx-mapWrap" aria-label="Serbia heat map">
            <div className="ovrx-mapShape" />

            {ovrxHeatPoints
              .filter((p) => ovrxRegion === "All Regions" || p.region === ovrxRegion)
              .filter((p) => {
                const q = ovrxQuery.trim().toLowerCase();
                if (!q) return true;
                return (
                  p.id.toLowerCase().includes(q) ||
                  p.name.toLowerCase().includes(q) ||
                  p.region.toLowerCase().includes(q)
                );
              })
              .map((p) => (
                <OvrxMapBubble key={p.id} point={p} mode={ovrxHeatMode} />
              ))}

            <div className="ovrx-mapLegend">
              <div className="ovrx-legendTitle">{ovrxHeatMode}</div>
              <div className="ovrx-legendScale">
                <span>Low</span>
                <div className="ovrx-legendBar" />
                <span>High</span>
              </div>
            </div>
          </div>
        </div>

        {/* Donut */}
        <div className="ovrx-card ovrx-donutCard">
          <h3 className="ovrx-cardTitle">Disputes by Type</h3>

          <div className="ovrx-donutWrap">
            <OvrxDonut />
            <div className="ovrx-donutLabels">
              <OvrxDonutLegendItem label="Ownership" value="38%" />
              <OvrxDonutLegendItem label="Boundary" value="28%" />
              <OvrxDonutLegendItem label="Inheritance" value="22%" />
              <OvrxDonutLegendItem label="Encumbrance" value="12%" />
            </div>
          </div>
        </div>
      </div>

      {/* Monthly trends */}
      <div className="ovrx-card ovrx-trendsCard">
        <div className="ovrx-cardHead">
          <h3 className="ovrx-cardTitle">Monthly Activity Trends</h3>
        </div>

        <div className="ovrx-chartWrap">
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={ovrxMonthlySeries} margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
              <CartesianGrid strokeDasharray="4 4" />
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip content={<OvrxTrendsTooltip />} />
              <Legend />
              <Area type="monotone" dataKey="transfers" stackId="1" strokeWidth={2} />
              <Area type="monotone" dataKey="disputes" stackId="1" strokeWidth={2} />
              <Area type="monotone" dataKey="mortgages" stackId="1" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom charts */}
      <div className="ovrx-bottomGrid">
        <div className="ovrx-card">
          <div className="ovrx-cardHead">
            <h3 className="ovrx-cardTitle">Transfers by Type</h3>
          </div>
          <div className="ovrx-chartWrap">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={ovrxTransfersByType} layout="vertical" margin={{ top: 10, right: 20, bottom: 10, left: 40 }}>
                <CartesianGrid strokeDasharray="4 4" />
                <XAxis type="number" />
                <YAxis dataKey="type" type="category" width={90} />
                <Tooltip content={<OvrxSimpleTooltip />} />
                <Bar dataKey="count" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="ovrx-card">
          <div className="ovrx-cardHead">
            <h3 className="ovrx-cardTitle">Fraud Prevention</h3>
          </div>
          <div className="ovrx-chartWrap">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={ovrxFraudPrevention} margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
                <CartesianGrid strokeDasharray="4 4" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip content={<OvrxSimpleTooltip />} />
                <Bar dataKey="flagged" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="ovrx-footerSpace" />
    </div>
  );
}

/* ------------------------- Components ------------------------- */

function OvrxKpiCard({ title, value, delta, deltaType, sub, icon }) {
  return (
    <div className="ovrx-card ovrx-kpiCard">
      <div className="ovrx-kpiTop">
        <div>
          <div className="ovrx-kpiTitle">{title}</div>
          <div className="ovrx-kpiValue">{value}</div>
          {sub ? <div className="ovrx-kpiSub">{sub}</div> : null}
          {delta ? (
            <div className={`ovrx-kpiDelta ${deltaType === "up" ? "ovrx-is-up" : "ovrx-is-down"}`}>
              <span className="ovrx-deltaArrow">{deltaType === "up" ? "▲" : "▼"}</span>
              {delta}
              <span className="ovrx-kpiVs"> vs last month</span>
            </div>
          ) : null}
        </div>

        <div className="ovrx-kpiIcon" aria-hidden="true">
          {icon}
        </div>
      </div>
    </div>
  );
}

function OvrxMiniStat({ title, value, icon }) {
  return (
    <div className="ovrx-card ovrx-miniCard">
      <div className="ovrx-miniIcon" aria-hidden="true">
        {icon}
      </div>
      <div>
        <div className="ovrx-miniValue">{value}</div>
        <div className="ovrx-miniTitle">{title}</div>
      </div>
    </div>
  );
}

function OvrxMapBubble({ point, mode }) {
  const size = 18 + point.intensity * 22;
  const hueClass =
    point.intensity > 0.72 ? "ovrx-is-hot" : point.intensity > 0.42 ? "ovrx-is-warm" : "ovrx-is-cool";

  const valueLabel =
    mode === "Processing" ? `${point.value.toFixed(1)}s avg` : `${ovrxFormatInt(Math.round(point.value))}`;

  return (
    <div
      className={`ovrx-bubble ${hueClass}`}
      style={{ left: `${point.x}%`, top: `${point.y}%`, width: size, height: size }}
      title={`${point.name} • ${mode}: ${valueLabel}`}
    >
      <span className="ovrx-bubbleLetter">{point.id.slice(0, 1)}</span>
      <div className="ovrx-bubbleTag">
        <div className="ovrx-bubbleName">{point.name}</div>
        <div className="ovrx-bubbleMetric">
          {mode}: <b>{valueLabel}</b>
        </div>
      </div>
    </div>
  );
}

function OvrxTrendsTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0]?.payload;
  return (
    <div className="ovrx-tooltip">
      <div className="ovrx-tooltipTitle">{label}</div>
      <div className="ovrx-tooltipRow">
        <span>Transfers</span>
        <b>{ovrxFormatInt(item.transfers)}</b>
      </div>
      <div className="ovrx-tooltipRow">
        <span>Disputes</span>
        <b>{ovrxFormatInt(item.disputes)}</b>
      </div>
      <div className="ovrx-tooltipRow">
        <span>Mortgages</span>
        <b>{ovrxFormatInt(item.mortgages)}</b>
      </div>
    </div>
  );
}

function OvrxSimpleTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="ovrx-tooltip">
      <div className="ovrx-tooltipTitle">{label}</div>
      {payload.map((p) => (
        <div className="ovrx-tooltipRow" key={p.dataKey}>
          <span>{p.dataKey}</span>
          <b>{ovrxFormatInt(p.value)}</b>
        </div>
      ))}
    </div>
  );
}

function OvrxDonut() {
  return (
    <div className="ovrx-donut" aria-hidden="true">
      <div className="ovrx-donutInner" />
    </div>
  );
}

function OvrxDonutLegendItem({ label, value }) {
  return (
    <div className="ovrx-donutItem">
      <div className="ovrx-donutLabel">{label}</div>
      <div className="ovrx-donutValue">{value}</div>
    </div>
  );
}

/* ------------------------- Utils ------------------------- */

function ovrxFormatInt(n) {
  const x = Number.isFinite(n) ? Math.round(n) : 0;
  return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function ovrxDaysBetween(a, b) {
  const ms = Math.abs(a.getTime() - b.getTime());
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

function ovrxHashToIndex(str, mod) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h % mod;
}

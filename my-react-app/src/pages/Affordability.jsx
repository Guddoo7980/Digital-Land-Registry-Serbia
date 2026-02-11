import React, { useMemo, useState } from "react";
import "./Affordability.css";
import "leaflet/dist/leaflet.css";

import { MapContainer, TileLayer, CircleMarker, Tooltip } from "react-leaflet";

import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ReTooltip,
} from "recharts";

/* =========================
   Helpers
   ========================= */

// Mortgage EMI (monthly) using standard annuity formula
function calcMonthlyEMI(priceEUR, annualRate = 0.06, years = 25) {
  const r = annualRate / 12;
  const n = years * 12;
  if (r === 0) return priceEUR / n;
  const pow = Math.pow(1 + r, n);
  return (priceEUR * r * pow) / (pow - 1);
}

function calcMetrics({ priceK, incomeK }, { maxRatio, maxEmiPct }) {
  const price = priceK * 1000;
  const incomeAnnual = incomeK * 1000;
  const incomeMonthly = incomeAnnual / 12;

  const ratio = incomeAnnual > 0 ? price / incomeAnnual : 999;

  const emiMonthly = calcMonthlyEMI(price, 0.06, 25);
  const emiPct = incomeMonthly > 0 ? (emiMonthly / incomeMonthly) * 100 : 999;

  const affordableByRatio = ratio <= maxRatio;
  const affordableByEmi = emiPct <= maxEmiPct;

  // status: green if passes both; amber if passes one; red if passes none
  let status = "critical";
  if (affordableByRatio && affordableByEmi) status = "affordable";
  else if (affordableByRatio || affordableByEmi) status = "stressed";

  return { ratio, emiPct, status };
}

function statusLabel(status) {
  if (status === "affordable") return "Affordable";
  if (status === "stressed") return "Stressed";
  return "Critical";
}

function statusColor(status) {
  if (status === "affordable") return "#12b76a"; // green
  if (status === "stressed") return "#f79009"; // amber
  return "#d92d20"; // red
}

function fmtK(n) {
  const v = Math.round(n);
  return `${v}K`;
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

/* =========================
   Base data
   ========================= */

const SERBIA_CITIES = [
  { city: "Belgrade", lat: 44.8176, lng: 20.4633, priceK: 185, incomeK: 15, eligible: 18, newUnits: 342, deltaPct: -5.2 },
  { city: "Novi Sad", lat: 45.2671, lng: 19.8335, priceK: 145, incomeK: 14, eligible: 24, newUnits: 187, deltaPct: 8.4 },
  { city: "Niš", lat: 43.3209, lng: 21.8958, priceK: 78, incomeK: 11, eligible: 38, newUnits: 124, deltaPct: 12.1 },
  { city: "Kragujevac", lat: 44.0128, lng: 20.9114, priceK: 68, incomeK: 10, eligible: 42, newUnits: 98, deltaPct: 15.3 },
  { city: "Subotica", lat: 46.1006, lng: 19.6653, priceK: 72, incomeK: 10, eligible: 40, newUnits: 76, deltaPct: 6.8 },
  { city: "Zrenjanin", lat: 45.3814, lng: 20.3861, priceK: 55, incomeK: 9, eligible: 48, newUnits: 54, deltaPct: 9.2 },
  { city: "Pančevo", lat: 44.8705, lng: 20.6403, priceK: 95, incomeK: 12, eligible: 35, newUnits: 67, deltaPct: -2.1 },
  { city: "Čačak", lat: 43.8914, lng: 20.3497, priceK: 48, incomeK: 9, eligible: 52, newUnits: 43, deltaPct: 18.4 },
  { city: "Leskovac", lat: 42.9981, lng: 21.9465, priceK: 42, incomeK: 8, eligible: 55, newUnits: 38, deltaPct: 22.6 },
  { city: "Kraljevo", lat: 43.7246, lng: 20.6870, priceK: 52, incomeK: 9, eligible: 50, newUnits: 45, deltaPct: 14.2 },
];

/* =========================
   Chart tooltip
   ========================= */

function ChartTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const p = payload[0]?.payload;
  if (!p) return null;

  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e3eaf7",
        borderRadius: 10,
        padding: 10,
        boxShadow: "0 10px 30px rgba(16,24,40,0.12)",
        minWidth: 220,
      }}
    >
      <div style={{ fontWeight: 900, marginBottom: 6 }}>{p.label}</div>
      <div>Income: <b>€{p.x}K/yr</b></div>
      <div>Price: <b>€{p.y}K</b></div>
      <div>P/I Ratio: <b>{round1(p.ratio)}x</b></div>
      <div>EMI %: <b>{round1(p.emiPct)}%</b></div>
      <div>Status: <b>{statusLabel(p.status)}</b></div>
    </div>
  );
}

/* =========================
   Map component
   ========================= */

function SerbiaCityMap({ cities }) {
  const center = useMemo(() => [44.1, 20.8], []);
  const [hovered, setHovered] = useState(null);

  return (
    <section className="srAff_card">
      <header className="srAff_cardHeader">
        <h3 className="srAff_cardTitle">Serbia Affordability Map</h3>
        <p className="srAff_muted">Hover on points to see city affordability metrics</p>
      </header>

      <div className="srAff_mapWrap">
        <MapContainer center={center} zoom={7} scrollWheelZoom={true} style={{ height: 420, width: "100%" }}>
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {cities.map((c) => {
            const color = statusColor(c.status);
            const radius = Math.min(14, Math.max(6, Math.round(c.ratio))); // scale marker by ratio a bit

            return (
              <CircleMarker
                key={c.city}
                center={[c.lat, c.lng]}
                radius={radius}
                pathOptions={{
                  color,
                  fillColor: color,
                  fillOpacity: 0.75,
                  weight: hovered?.city === c.city ? 3 : 1,
                  opacity: 0.95,
                }}
                eventHandlers={{
                  mouseover: () => setHovered(c),
                  mouseout: () => setHovered(null),
                }}
              >
                <Tooltip direction="top" offset={[0, -6]} opacity={1} permanent={false}>
                  <div style={{ minWidth: 200 }}>
                    <div style={{ fontWeight: 900, marginBottom: 6 }}>{c.city}</div>
                    <div>Status: <b>{statusLabel(c.status)}</b></div>
                    <div>Price: <b>€{c.priceK}K</b></div>
                    <div>Income: <b>€{c.incomeK}K/yr</b></div>
                    <div>P/I Ratio: <b>{round1(c.ratio)}x</b></div>
                    <div>EMI %: <b>{round1(c.emiPct)}%</b></div>
                  </div>
                </Tooltip>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>
    </section>
  );
}

/* =========================
   Main page
   ========================= */

export default function Affordability() {
  // sliders (live)
  const [maxRatioUI, setMaxRatioUI] = useState(8);
  const [maxEmiUI, setMaxEmiUI] = useState(35);

  // applied simulation (only changes on Run)
  const [sim, setSim] = useState({ maxRatio: 8, maxEmiPct: 35 });

  // compute cities with simulation values (applied)
  const cities = useMemo(() => {
    return SERBIA_CITIES.map((c) => {
      const m = calcMetrics(c, sim);
      return { ...c, ...m };
    });
  }, [sim]);

  // KPIs derived from simulation
  const kpis = useMemo(() => {
    const ratios = cities.map((c) => c.ratio).sort((a, b) => a - b);
    const medianRatio = ratios.length ? ratios[Math.floor(ratios.length / 2)] : 0;

    const affordableCount = cities.filter((c) => c.status === "affordable").length;
    const eligiblePct = cities.length ? Math.round((affordableCount / cities.length) * 100) : 0;

    // keep these demo metrics but make eligible dynamic
    return [
      { title: "National HAI", value: round1(medianRatio).toString(), sub: "Price to Income Ratio", delta: "" },
      { title: "Eligible Households", value: `${eligiblePct}%`, sub: "Can afford median home", delta: "" },
      { title: "New Affordable Units", value: "1,074", sub: "Min increase", delta: "+8.2%" },
      { title: "Median Ratio", value: `${round1(medianRatio)}x`, sub: "Price / Annual Income", delta: "" },
    ];
  }, [cities]);

  // chart points (same look as your image)
  const chartData = useMemo(() => {
    return cities
      .map((c) => ({
        label: c.city,
        x: c.incomeK, // €K/year
        y: c.priceK,  // €K
        ratio: c.ratio,
        emiPct: c.emiPct,
        status: c.status,
      }))
      .sort((a, b) => a.x - b.x);
  }, [cities]);

  const chartGreen = useMemo(() => chartData.filter((d) => d.status === "affordable"), [chartData]);
  const chartAmber = useMemo(() => chartData.filter((d) => d.status === "stressed"), [chartData]);
  const chartRed = useMemo(() => chartData.filter((d) => d.status === "critical"), [chartData]);

  function onRunSimulation() {
    setSim({ maxRatio: Number(maxRatioUI), maxEmiPct: Number(maxEmiUI) });
  }

  return (
    <div id="sr_afford_root_9182" className="srAff_page">
      <div className="srAff_container">
        <div className="srAff_topTitle">
          <div className="srAff_pill">Housing Policy</div>
          <h1 className="srAff_h1">Affordable Housing Dashboard</h1>
          <p className="srAff_muted">Housing affordability anchored to income reality — not headline prices</p>
        </div>

        <div className="srAff_kpiRow">
          {kpis.map((k) => (
            <div className="srAff_kpiCard" key={k.title}>
              <div className="srAff_kpiTitle">{k.title}</div>
              <div className="srAff_kpiValue">
                {k.value} {k.delta ? <span className="srAff_kpiDelta">{k.delta}</span> : null}
              </div>
              <div className="srAff_kpiSub">{k.sub}</div>
            </div>
          ))}
        </div>

        <div className="srAff_grid2">
          {/* ===== Scatter Chart ===== */}
          <section className="srAff_card">
            <header className="srAff_cardHeader">
              <h3 className="srAff_cardTitle">Income vs Price by Decile</h3>
              <p className="srAff_muted">Red zone = structurally unaffordable (ratio &gt; {sim.maxRatio}x)</p>
            </header>

            <div className="srAff_chartMock" style={{ height: 360 }}>
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 30, left: 10 }}>
                  <CartesianGrid strokeDasharray="4 6" />
                  <XAxis
                    type="number"
                    dataKey="x"
                    name="Income"
                    unit="K"
                    tickFormatter={(v) => `${v}K`}
                    label={{
                      value: "Household Income (€K/year)",
                      position: "bottom",
                      offset: 10,
                    }}
                  />
                  <YAxis
                    type="number"
                    dataKey="y"
                    name="Price"
                    unit="K"
                    tickFormatter={(v) => `${v}K`}
                    label={{
                      value: "Median Price (€K)",
                      angle: -90,
                      position: "insideLeft",
                    }}
                  />

                  <ReTooltip content={<ChartTooltip />} />

                  {/* Same style as your image: green dots + red dots (and amber in-between) */}
                  <Scatter data={chartGreen} fill="#12b76a" />
                  <Scatter data={chartAmber} fill="#f79009" />
                  <Scatter data={chartRed} fill="#d92d20" />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* ===== Simulation ===== */}
          <section className="srAff_card">
            <header className="srAff_cardHeader">
              <h3 className="srAff_cardTitle">Policy Simulation</h3>
              <p className="srAff_muted">Adjust thresholds to simulate policy impact</p>
            </header>

            <div className="srAff_simBlock">
              <div className="srAff_simRow">
                <span>Max Price-to-Income Ratio</span>
                <b>{maxRatioUI}x</b>
              </div>
              <input
                className="srAff_range"
                type="range"
                min="4"
                max="12"
                value={maxRatioUI}
                onChange={(e) => setMaxRatioUI(e.target.value)}
              />
              <div className="srAff_small">EU benchmark: 6–8x annual income</div>

              <div className="srAff_simRow" style={{ marginTop: 14 }}>
                <span>Max EMI % of Income</span>
                <b>{maxEmiUI}%</b>
              </div>
              <input
                className="srAff_range"
                type="range"
                min="20"
                max="50"
                value={maxEmiUI}
                onChange={(e) => setMaxEmiUI(e.target.value)}
              />
              <div className="srAff_small">Recommended: 30–35% of monthly income</div>

              <button className="srAff_btnPrimary" type="button" onClick={onRunSimulation}>
                Run Simulation
              </button>

              <div className="srAff_small">
                Applied: <b>{sim.maxRatio}x</b> &nbsp;|&nbsp; <b>{sim.maxEmiPct}%</b>
              </div>
            </div>
          </section>
        </div>

        {/* ===== Map (also reflects simulation status) ===== */}
        <SerbiaCityMap cities={cities} />

        {/* ===== Heatmap ===== */}
        <section className="srAff_card">
          <header className="srAff_cardHeader">
            <h3 className="srAff_cardTitle">City Affordability Heatmap</h3>
            <p className="srAff_muted">Green = affordable, Amber = stressed, Red = critical</p>
          </header>

          <div className="srAff_heatGrid">
            {cities.slice(0, 10).map((c) => {
              const s = c.status;
              return (
                <div key={c.city} className={`srAff_heatCard srAff_heatCard_${s}`}>
                  <div className="srAff_heatCity">{c.city}</div>
                  <div className="srAff_heatScore">{round1(c.ratio)}x</div>
                  <div className="srAff_heatLabel">P/I Ratio</div>
                  <div className="srAff_heatStatus">
                    <span className={`srAff_status srAff_status_${s}`}>{statusLabel(s)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ===== Table ===== */}
        <section className="srAff_card">
          <header className="srAff_cardHeader">
            <h3 className="srAff_cardTitle">Detailed City Analysis</h3>
          </header>

          <div className="srAff_tableWrap">
            <table className="srAff_table">
              <thead>
                <tr>
                  <th>City</th>
                  <th>Median Price</th>
                  <th>Median Income</th>
                  <th>P/I Ratio</th>
                  <th>EMI %</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {cities.map((c) => (
                  <tr key={c.city}>
                    <td>{c.city}</td>
                    <td>€{c.priceK}K</td>
                    <td>€{c.incomeK}K/yr</td>
                    <td>{round1(c.ratio)}x</td>
                    <td>{round1(c.emiPct)}%</td>
                    <td>
                      <span className={`srAff_status srAff_status_${c.status}`}>{statusLabel(c.status)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

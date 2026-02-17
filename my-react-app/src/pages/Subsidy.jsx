// src/pages/Subsidy.jsx
import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "./Subsidy.css";
import Header from "../components/Header";
import Navbar from "../components/Navbar";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

const Currency = ({ value }) => {
  if (value === null || value === undefined) return "-";
  const num = Number(value);
  if (Number.isNaN(num)) return String(value);
  return `€${num.toFixed(1)}M`;
};

const Percent = ({ value, decimals = 1 }) => {
  if (value === null || value === undefined) return "-";
  const num = Number(value);
  if (Number.isNaN(num)) return String(value);
  return `${num.toFixed(decimals)}%`;
};

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

export default function Subsidy() {
  const navigate = useNavigate();

  const goBack = () => {
    const prev = sessionStorage.getItem("prev_path");
    if (prev) navigate(prev);
    else navigate("/overview");
  };

  const kpis = useMemo(
    () => ({
      totalBudget: 125.0,
      allocated: 98.5,
      utilized: 76.2,
      leakagePct: 3.2,
    }),
    []
  );

  const allocatedPct = useMemo(
    () => (kpis.allocated / kpis.totalBudget) * 100,
    [kpis]
  );
  const utilizedPct = useMemo(
    () => (kpis.utilized / kpis.allocated) * 100,
    [kpis]
  );

  const incomeData = useMemo(
    () => [
      { bracket: "< €5,000", allocated: 28.5, utilized: 24.8 },
      { bracket: "€5,000 – €10,000", allocated: 35.2, utilized: 28.1 },
      { bracket: "€10,000 – €15,000", allocated: 22.8, utilized: 16.2 },
      { bracket: "€15,000 – €20,000", allocated: 8.5, utilized: 5.1 },
      { bracket: "> €20,000", allocated: 3.5, utilized: 2.0 },
    ],
    []
  );

  const cityData = useMemo(
    () => [
      { city: "Belgrade", budget: 45.0, utilized: 38.0 },
      { city: "Novi Sad", budget: 24.0, utilized: 19.5 },
      { city: "Niš", budget: 16.0, utilized: 12.0 },
      { city: "Kragujevac", budget: 10.0, utilized: 7.2 },
      { city: "Other", budget: 12.0, utilized: 3.4 },
    ],
    []
  );

  // ✅ Removed cards: Income mismatch & Construction delay
  const redFlags = useMemo(
    () => [
      { title: "Premium property subsidy", cases: 45, amount: "€890K" },
      { title: "Repeated beneficiary", cases: 23, amount: "€456K" },
      { title: "False documentation", cases: 12, amount: "€340K" },
    ],
    []
  );

  // ✅ Outcome: removed avgPriceReduction & monthsToPossession
  const outcome = useMemo(
    () => ({
      unitsDelivered: 8920,
      totalSubsidized: 12450,
      deliveryRate: 71.6,
      deliveryDelta: 2.4,
      satisfaction: 7.8,
    }),
    []
  );

  const eligibilityRows = useMemo(
    () => [
      {
        bracket: "< €5,000",
        allocated: 28.5,
        utilized: 24.8,
        beneficiaries: 4850,
        utilizationPct: 87,
        leakagePct: 1.8,
      },
      {
        bracket: "€5,000 – €10,000",
        allocated: 35.2,
        utilized: 28.1,
        beneficiaries: 4200,
        utilizationPct: 80,
        leakagePct: 2.4,
      },
      {
        bracket: "€10,000 – €15,000",
        allocated: 22.8,
        utilized: 16.2,
        beneficiaries: 2400,
        utilizationPct: 71,
        leakagePct: 4.2,
      },
      {
        bracket: "€15,000 – €20,000",
        allocated: 8.5,
        utilized: 5.1,
        beneficiaries: 780,
        utilizationPct: 60,
        leakagePct: 5.8,
      },
      {
        bracket: "> €20,000",
        allocated: 3.5,
        utilized: 2.0,
        beneficiaries: 220,
        utilizationPct: 57,
        leakagePct: 8.1,
      },
    ],
    []
  );

  const leakageTone = (pct) => {
    if (pct <= 2.5) return "good";
    if (pct <= 5) return "warn";
    return "bad";
  };

  return (
    <>
      <Header />
      <Navbar />

      <div className="subsidyPage">
        <div className="subsidyWrap">
          {/* Breadcrumb */}
          <div className="crumbRow">
            <button className="crumbBackBtn" onClick={goBack} type="button" aria-label="Back">
              ←
            </button>
            <span className="crumbText">Policy Dashboard</span>
            <span className="crumbSep">/</span>
            <span className="crumbText strong">Subsidy Allocation</span>
          </div>

          {/* Hero */}
          <div className="hero">
            <div className="heroBadge">
              <span className="heroBadgeIcon">▦</span>
              <span>Subsidy Management</span>
            </div>

            <h1 className="heroTitle">Subsidy Allocation Dashboard</h1>
            <p className="heroSub">
              Precise, targeted, leak-proof, and politically defensible subsidies
            </p>
          </div>

          {/* KPI Cards */}
          <div className="kpiGrid">
            <div className="card kpiCard">
              <div className="kpiTop">
                <div className="kpiLabel">
                  <span className="kpiDot neutral">□</span>
                  <span>Total Budget</span>
                </div>
              </div>
              <div className="kpiValue">
                <Currency value={kpis.totalBudget} />
              </div>
              <div className="kpiMeta">FY 2024 Allocation</div>
            </div>

            <div className="card kpiCard tintBlue">
              <div className="kpiTop">
                <div className="kpiLabel">
                  <span className="kpiDot blue">◎</span>
                  <span>Allocated</span>
                </div>
              </div>
              <div className="kpiValue">
                <Currency value={kpis.allocated} />
              </div>
              <div className="kpiProgress">
                <div className="barTrack">
                  <div
                    className="barFill blueFill"
                    style={{ width: `${clamp(allocatedPct, 0, 100)}%` }}
                  />
                </div>
                <div className="kpiFoot">
                  <span>
                    <Percent value={allocatedPct} /> of budget
                  </span>
                </div>
              </div>
            </div>

            <div className="card kpiCard tintGreen">
              <div className="kpiTop">
                <div className="kpiLabel">
                  <span className="kpiDot green">✓</span>
                  <span>Utilized</span>
                </div>
              </div>
              <div className="kpiValue">
                <Currency value={kpis.utilized} />
              </div>
              <div className="kpiProgress">
                <div className="barTrack">
                  <div
                    className="barFill greenFill"
                    style={{ width: `${clamp(utilizedPct, 0, 100)}%` }}
                  />
                </div>
                <div className="kpiFoot">
                  <span>
                    <Percent value={utilizedPct} /> utilization rate
                  </span>
                </div>
              </div>
            </div>

            <div className="card kpiCard tintRed">
              <div className="kpiTop">
                <div className="kpiLabel">
                  <span className="kpiDot red">▲</span>
                  <span>Leakage</span>
                </div>
              </div>
              <div className="kpiValue">
                <Percent value={kpis.leakagePct} />
              </div>
              <div className="kpiMeta">Mismatch / fraud detected</div>
            </div>
          </div>

          {/* Charts */}
          <div className="twoCol">
            <div className="card sectionCard">
              <div className="sectionHead">
                <h3>Allocation by Income Bracket</h3>
                <p>Budget vs utilization across income levels (€M)</p>
              </div>

              <div className="chartBox">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={incomeData} barCategoryGap={16}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" />
                    <XAxis dataKey="bracket" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(v) => [`€${Number(v).toFixed(1)}M`, ""]} />
                    <Legend />
                    <Bar dataKey="allocated" name="Allocated" fill="#2563eb" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="utilized" name="Utilized" fill="#10b981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card sectionCard">
              <div className="sectionHead">
                <h3>Allocation by City</h3>
                <p>Geographic distribution of subsidies (€M)</p>
              </div>

              <div className="chartBox">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={cityData} layout="vertical" barCategoryGap={14}>
                    <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                    <XAxis type="number" tick={{ fontSize: 12 }} />
                    <YAxis type="category" dataKey="city" tick={{ fontSize: 12 }} width={90} />
                    <Tooltip formatter={(v) => [`€${Number(v).toFixed(1)}M`, ""]} />
                    <Legend />
                    <Bar dataKey="budget" name="Budget" fill="#2563eb" radius={[0, 8, 8, 0]} />
                    <Bar dataKey="utilized" name="Utilized" fill="#10b981" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Red Flags */}
          <div className="card sectionCard">
            <div className="sectionHead">
              <div className="titleWithIcon">
                <span className="alertIcon">⚠</span>
                <div>
                  <h3>Subsidy Red Flags</h3>
                  <p>Anomalies and potential fraud indicators</p>
                </div>
              </div>
            </div>

            <div className="flagGrid">
              {redFlags.map((f) => (
                <div className="flagCard" key={f.title}>
                  <div className="flagTitle">{f.title}</div>
                  <div className="flagRow">
                    <div className="flagCases">
                      <span className="flagNum">{f.cases}</span>{" "}
                      <span className="flagSmall">cases</span>
                    </div>
                    <div className="flagAmt">{f.amount}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Outcome Tracking */}
          <div className="card sectionCard">
            <div className="sectionHead">
              <h3>Outcome Tracking</h3>
              <p>Measuring subsidy effectiveness and impact</p>
            </div>

            {/* ✅ Merged: Units Delivered + Delivery Rate into ONE card */}
            <div className="outcomeGrid">
              <div className="miniCard mergedOutcome">
                <div className="mergedTop">
                  <div className="miniIcon green">◎</div>
                  <div className="mergedPct">{outcome.deliveryRate.toFixed(1)}%</div>
                </div>

                <div className="mergedLabel">Delivery Rate</div>
                <div className="mergedDelta">↗ +{outcome.deliveryDelta.toFixed(1)}% vs last year</div>

                <div className="mergedNums">
                  <div className="mergedNumItem">
                    <div className="mergedNum">{outcome.unitsDelivered.toLocaleString()}</div>
                    <div className="mergedSub">Delivered</div>
                  </div>

                  <div className="mergedDivider" />

                  <div className="mergedNumItem">
                    <div className="mergedNum">{outcome.totalSubsidized.toLocaleString()}</div>
                    <div className="mergedSub">Subsidized</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="satisfaction">
              <div className="satLeft">
                <span className="star">☆</span>
                <div className="satTitle">Beneficiary Satisfaction Score</div>
              </div>

              <div className="satRight">
                <div className="satScore">{outcome.satisfaction.toFixed(1)}/10</div>
                <div className="satBar">
                  <div className="satTrack">
                    <div
                      className="satFill"
                      style={{
                        width: `${clamp((outcome.satisfaction / 10) * 100, 0, 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Eligibility Matrix */}
          <div className="card sectionCard">
            <div className="sectionHead">
              <h3>Eligibility Matrix</h3>
              <p>Cross-filter: Income × Property Size × Location × First-time buyer</p>
            </div>

            <div className="tableWrap">
              <table className="matrix">
                <thead>
                  <tr>
                    <th>Income Bracket</th>
                    <th>Allocated</th>
                    <th>Utilized</th>
                    <th>Beneficiaries</th>
                    <th>Utilization %</th>
                    <th>Leakage %</th>
                  </tr>
                </thead>

                <tbody>
                  {eligibilityRows.map((r) => (
                    <tr key={r.bracket}>
                      <td className="tdStrong">{r.bracket}</td>
                      <td>
                        <Currency value={r.allocated} />
                      </td>
                      <td>
                        <Currency value={r.utilized} />
                      </td>
                      <td>{r.beneficiaries.toLocaleString()}</td>
                      <td>
                        <div className="utilCell">
                          <div className="utilTrack">
                            <div
                              className="utilFill"
                              style={{ width: `${clamp(r.utilizationPct, 0, 100)}%` }}
                            />
                          </div>
                          <div className="utilPct">{r.utilizationPct}%</div>
                        </div>
                      </td>
                      <td>
                        <span className={`pill ${leakageTone(r.leakagePct)}`}>
                          {r.leakagePct.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pageFooterPad" />
        </div>
      </div>
    </>
  );
}

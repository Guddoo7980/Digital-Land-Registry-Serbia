import React, { useEffect } from "react";
import "./Subsidy.css";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as ReTooltip,
  ResponsiveContainer,
  CartesianGrid,
  AreaChart,
  Area,
} from "recharts";

function formatNumber(n) {
  return new Intl.NumberFormat("en-IN").format(n);
}

function TooltipWrap({ title, desc, children }) {
  return (
    <div className="subsidy-tooltipWrap">
      {children}
      <div className="subsidy-tooltip" role="tooltip" aria-label={title}>
        <div className="subsidy-tooltipTitle">{title}</div>
        <div className="subsidy-tooltipDesc">{desc}</div>
      </div>
    </div>
  );
}

function ProgressBar({ label, value, unit = "%", hint }) {
  useEffect(() => {
    // trigger css transition after mount
  }, []);
  return (
    <TooltipWrap title={label} desc={hint}>
      <div className="subsidy-progressRow">
        <div className="subsidy-progressTop">
          <div className="subsidy-progressLabel">{label}</div>
          <div className="subsidy-progressValue">
            {value}
            {unit}
          </div>
        </div>
        <div className="subsidy-progress">
          <div
            className="subsidy-progress__fill"
            style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
          />
        </div>
      </div>
    </TooltipWrap>
  );
}

export default function Subsidy() {
  // --- SAMPLE DATA (replace with API values later) ---
  const kpis = [
    {
      title: "Total Subsidies Disbursed",
      value: "₹ 5,200 Cr.",
      hint: "Total amount released under subsidy-linked land registry schemes.",
      sub: "Current reporting period",
    },
    {
      title: "Beneficiaries Assisted",
      value: "1.8 Million",
      hint: "Unique households/individuals supported through the subsidy program.",
      sub: "Verified unique beneficiaries",
    },
    {
      title: "Average Subsidy Per Beneficiary",
      value: "₹ 28,900",
      hint: "Average subsidy amount per beneficiary (total/beneficiaries).",
      sub: "Computed average",
    },
  ];

  const landTitlesIssued = [
    { year: "2020", titlesK: 85 },
    { year: "2021", titlesK: 120 },
    { year: "2022", titlesK: 150 },
    { year: "2023", titlesK: 170 },
  ];

  const satisfactionTrend = [
    { m: "Jan", v: 68 },
    { m: "Feb", v: 72 },
    { m: "Mar", v: 70 },
    { m: "Apr", v: 76 },
    { m: "May", v: 78 },
    { m: "Jun", v: 81 },
    { m: "Jul", v: 80 },
    { m: "Aug", v: 84 },
    { m: "Sep", v: 86 },
    { m: "Oct", v: 89 },
    { m: "Nov", v: 90 },
    { m: "Dec", v: 92 },
  ];

  const impactTiles = [
    {
      label: "Small Farmers Assisted",
      value: "780,000",
      hint: "Beneficiaries from small/marginal farmer category.",
    },
    {
      label: "Low-Income Families",
      value: "620,000",
      hint: "Beneficiaries from low-income household category.",
    },
  ];

  const formalization = [
    {
      label: "New Land Titles",
      pct: 86,
      hint: "New titles issued vs annual target.",
    },
    {
      label: "Disputed Cases Resolved",
      pct: 79,
      hint: "Dispute resolutions vs annual target.",
    },
  ];

  const utilizationByRegion = [
    { region: "North", utilization: 85 },
    { region: "South", utilization: 78 },
    { region: "East", utilization: 82 },
    { region: "West", utilization: 73 },
  ];

  const fraudCasesStopped = 1850;
  const fundsUtilRate = 98;
  const productivityGrowth = 32;
  const satisfactionRate = 92;

  return (
    <div className="subsidy-root">
      {/* Header */}
      <header className="subsidy-header">
        <div className="subsidy-header__inner">
          <div className="subsidy-titleRow">
            <div className="subsidy-badge">Minister Dashboard</div>
            <h1 className="subsidy-title">
              Subsidy Effectiveness{" "}
              <span className="subsidy-title__muted">– Land Registry</span>
            </h1>
          </div>
          <p className="subsidy-subtitle">
            Hover any tile to view data definition. Responsive layout for mobile,
            tablet, desktop, and large display screens.
          </p>
        </div>
      </header>

      {/* Content */}
      <main className="subsidy-container">
        {/* KPIs */}
        <section className="subsidy-grid subsidy-grid--kpi">
          {kpis.map((k) => (
            <TooltipWrap key={k.title} title={k.title} desc={k.hint}>
              <div className="subsidy-card">
                <div className="subsidy-card__header">
                  <div className="subsidy-cardTitleRow">
                    <div className="subsidy-cardTitleBlock">
                      <h3 className="subsidy-cardTitle">{k.title}</h3>
                      <p className="subsidy-cardDesc">{k.sub}</p>
                    </div>
                    <div className="subsidy-iconBox" aria-hidden="true">
                      ₹
                    </div>
                  </div>
                </div>
                <div className="subsidy-card__content">
                  <div className="subsidy-kpiValue">{k.value}</div>
                </div>
              </div>
            </TooltipWrap>
          ))}
        </section>

        {/* Row 2 */}
        <section className="subsidy-grid subsidy-grid--row3 subsidy-mt">
          {/* Bar Chart */}
          <TooltipWrap
            title="Land Titles Issued (in '000s)"
            desc="Annual count of land titles issued (thousands)."
          >
            <div className="subsidy-card">
              <div className="subsidy-card__header">
                <h3 className="subsidy-cardTitle">
                  Land Titles Issued <span className="subsidy-mini">(in '000s)</span>
                </h3>
              </div>
              <div className="subsidy-card__content">
                <div className="subsidy-chartBox">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={landTitlesIssued} margin={{ left: 6, right: 6, top: 10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="year" tickLine={false} axisLine={false} />
                      <YAxis tickLine={false} axisLine={false} />
                      <ReTooltip
                        formatter={(v) => [`${v}k`, "Titles"]}
                        labelFormatter={(l) => `Year: ${l}`}
                      />
                      <Bar dataKey="titlesK" radius={[10, 10, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </TooltipWrap>

          {/* Region Utilization */}
          <TooltipWrap
            title="Subsidy Utilization by Region"
            desc="Share of allocated subsidy funds utilized by region (%)."
          >
            <div className="subsidy-card">
              <div className="subsidy-card__header">
                <h3 className="subsidy-cardTitle">Subsidy Utilization by Region</h3>
                <p className="subsidy-cardDesc">Percent utilization</p>
              </div>
              <div className="subsidy-card__content subsidy-stack">
                {utilizationByRegion.map((r) => (
                  <div key={r.region} className="subsidy-utilItem">
                    <div className="subsidy-utilRow">
                      <div className="subsidy-utilLabel">{r.region}</div>
                      <div className="subsidy-utilValue">{r.utilization}%</div>
                    </div>
                    <div className="subsidy-progress">
                      <div
                        className="subsidy-progress__fill"
                        style={{ width: `${r.utilization}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TooltipWrap>

          {/* Satisfaction */}
          <TooltipWrap
            title="Satisfaction Rate"
            desc="Beneficiary satisfaction score from feedback surveys (%)."
          >
            <div className="subsidy-card">
              <div className="subsidy-card__header">
                <h3 className="subsidy-cardTitle">Satisfaction Rate</h3>
                <p className="subsidy-cardDesc">12-month trend</p>
              </div>
              <div className="subsidy-card__content">
                <div className="subsidy-satisfactionRow">
                  <div>
                    <div className="subsidy-satisfactionValue">{satisfactionRate}%</div>
                    <div className="subsidy-note">Survey-based rating</div>
                  </div>
                  <div className="subsidy-sparkBox">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={satisfactionTrend} margin={{ left: 0, right: 0, top: 10, bottom: 0 }}>
                        <ReTooltip
                          formatter={(v) => [`${v}%`, "Satisfaction"]}
                          labelFormatter={(l) => `Month: ${l}`}
                        />
                        <Area dataKey="v" type="monotone" strokeWidth={2} fillOpacity={0.18} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          </TooltipWrap>
        </section>

        {/* Row 3 */}
        <section className="subsidy-grid subsidy-grid--row3 subsidy-mt">
          {/* Impact */}
          <TooltipWrap
            title="Income Level Impact"
            desc="Breakdown of beneficiaries by income/occupation segments."
          >
            <div className="subsidy-card">
              <div className="subsidy-card__header">
                <h3 className="subsidy-cardTitle">Income Level Impact</h3>
                <p className="subsidy-cardDesc">Key beneficiary segments</p>
              </div>
              <div className="subsidy-card__content subsidy-stack">
                {impactTiles.map((t) => (
                  <TooltipWrap key={t.label} title={t.label} desc={t.hint}>
                    <div className="subsidy-impactTile">
                      <div className="subsidy-impactIcon" aria-hidden="true">
                        ✓
                      </div>
                      <div className="subsidy-impactText">
                        <div className="subsidy-impactLabel">{t.label}</div>
                        <div className="subsidy-impactValue">{t.value}</div>
                      </div>
                    </div>
                  </TooltipWrap>
                ))}
              </div>
            </div>
          </TooltipWrap>

          {/* Formalization */}
          <TooltipWrap
            title="Land Formalization Success"
            desc="Outputs achieved through formalization: new titles and dispute resolutions."
          >
            <div className="subsidy-card">
              <div className="subsidy-card__header">
                <h3 className="subsidy-cardTitle">Land Formalization Success</h3>
                <p className="subsidy-cardDesc">Progress vs annual target</p>
              </div>
              <div className="subsidy-card__content subsidy-stack">
                {formalization.map((x) => (
                  <ProgressBar key={x.label} label={x.label} value={x.pct} hint={x.hint} />
                ))}
              </div>
            </div>
          </TooltipWrap>

          {/* Productivity */}
          <TooltipWrap
            title="Increase in Agricultural Productivity"
            desc="Estimated increase in productivity in serviced areas."
          >
            <div className="subsidy-card">
              <div className="subsidy-card__header">
                <h3 className="subsidy-cardTitle">Increase in Agricultural Productivity</h3>
                <p className="subsidy-cardDesc">Estimated impact</p>
              </div>
              <div className="subsidy-card__content">
                <div className="subsidy-bigMetric">
                  <div className="subsidy-bigMetricValue">{productivityGrowth}%</div>
                  <div className="subsidy-note">Growth</div>
                </div>
              </div>
            </div>
          </TooltipWrap>
        </section>

        {/* Row 4 */}
        <section className="subsidy-grid subsidy-grid--row2 subsidy-mt">
          {/* Fraud */}
          <TooltipWrap
            title="Fraudulent Claims Prevented"
            desc="Flagged/blocked fraudulent or duplicate subsidy claims."
          >
            <div className="subsidy-card">
              <div className="subsidy-card__header">
                <h3 className="subsidy-cardTitle">Fraudulent Claims Prevented</h3>
                <p className="subsidy-cardDesc">Integrity controls</p>
              </div>
              <div className="subsidy-card__content">
                <div className="subsidy-bigMetric">
                  <div className="subsidy-bigMetricValue">{formatNumber(fraudCasesStopped)}</div>
                  <div className="subsidy-note">Cases stopped</div>
                </div>
              </div>
            </div>
          </TooltipWrap>

          {/* Funds Utilization */}
          <TooltipWrap
            title="Funds Utilization Rate"
            desc="Funds utilization efficiency (spent/allocated) for the period."
          >
            <div className="subsidy-card">
              <div className="subsidy-card__header">
                <h3 className="subsidy-cardTitle">Funds Utilization Rate</h3>
                <p className="subsidy-cardDesc">Allocated → utilized</p>
              </div>
              <div className="subsidy-card__content">
                <div className="subsidy-bigMetric">
                  <div className="subsidy-bigMetricValue">{fundsUtilRate}%</div>
                  <div className="subsidy-note">Efficiency</div>
                </div>
                <div className="subsidy-mtSmall">
                  <div className="subsidy-progress">
                    <div
                      className="subsidy-progress__fill"
                      style={{ width: `${fundsUtilRate}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </TooltipWrap>
        </section>

        <div className="subsidy-tip">
          Replace sample values with live API data. Tooltips and layout are ready.
        </div>
      </main>
    </div>
  );
}

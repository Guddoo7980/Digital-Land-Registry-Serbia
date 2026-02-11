import React from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import Navbar from "../components/Navbar";
import "./Dashboard.css";

function CardLink({ to, children, ariaLabel }) {
  return (
    <Link className="dbCard" to={to} aria-label={ariaLabel || "Open details"}>
      {children}
    </Link>
  );
}

function Trend({ type = "up", text }) {
  return (
    <div className={`trend ${type}`}>
      <span className="trendDot" />
      <span className="trendText">{text}</span>
    </div>
  );
}

function Chip({ children, tone = "neutral" }) {
  return <span className={`chip ${tone}`}>{children}</span>;
}

function Donut({ value = 80, label, sublabel, accent = "var(--accent)" }) {
  const v = Math.max(0, Math.min(100, value));
  const dash = `${v} ${100 - v}`;
  return (
    <div className="donutWrap" style={{ "--donut-accent": accent }}>
      <svg className="donut" viewBox="0 0 36 36">
        <path
          className="donutBg"
          d="M18 2.0845
             a 15.9155 15.9155 0 0 1 0 31.831
             a 15.9155 15.9155 0 0 1 0 -31.831"
        />
        <path
          className="donutFg"
          strokeDasharray={dash}
          d="M18 2.0845
             a 15.9155 15.9155 0 0 1 0 31.831
             a 15.9155 15.9155 0 0 1 0 -31.831"
        />
      </svg>

      <div className="donutCenter">
        <div className="donutValue">{v.toFixed(1)}%</div>
        {label ? <div className="donutLabel">{label}</div> : null}
        {sublabel ? <div className="donutSub">{sublabel}</div> : null}
      </div>
    </div>
  );
}

function BarsAffordability() {
  const bars = [
    { name: "Lowest\nIncome", v: 9.1, cls: "bRed" },
    { name: "Lower\nIncome", v: 7.3, cls: "bGold" },
    { name: "Middle\nIncome", v: 6.2, cls: "bAmber" },
    { name: "Higher\nIncome", v: 5.7, cls: "bBlue" },
  ];
  const max = 10;

  return (
    <div className="barChart">
      <div className="barTop">
        <div className="barTitle">House Price-to-Income Ratio</div>
        <div className="barHint">Red Zone (&gt; 8x)</div>
      </div>

      <div className="barGrid">
        <div className="barAxis">
          {[10, 8, 6, 4].map((t) => (
            <div key={t} className="tick">
              <span>{t}x</span>
              <i />
            </div>
          ))}
        </div>

        <div className="barArea">
          <div className="dangerLine" />
          {bars.map((b) => (
            <div key={b.name} className="barCol">
              <div className="barLabelTop">{b.v.toFixed(1)}x</div>
              <div
                className={`bar ${b.cls}`}
                style={{ height: `${(b.v / max) * 100}%` }}
              />
              <div className="barLabelBottom">
                {b.name.split("\n").map((l, idx) => (
                  <span key={idx}>{l}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BubbleLineChart() {
  return (
    <div className="lineWrap">
      <div className="lineHead">
        <div className="lineScore">
          <div className="lineScoreNum">70</div>
          <div className="lineScoreMeta">
            <div className="riskBadge">High Risk Area</div>
          </div>
        </div>

        <div className="lineLegend">
          <div className="lg">
            <span className="dot price" /> Price growth
          </div>
          <div className="lg">
            <span className="dot income" /> Income growth
          </div>
        </div>
      </div>

      <svg className="lineSvg" viewBox="0 0 520 170" preserveAspectRatio="none">
        {[30, 70, 110, 150].map((y) => (
          <line key={y} x1="30" y1={y} x2="500" y2={y} className="gridLine" />
        ))}
        <line x1="30" y1="20" x2="30" y2="150" className="axisLine" />

        {["Q1", "Q2", "Q3", "Q4"].map((q, i) => (
          <text key={q} x={90 + i * 130} y="165" className="xLab">
            {q}
          </text>
        ))}

        <path className="line price" d="M 50 105 L 180 92 L 310 74 L 440 58" />
        <path className="line income" d="M 50 120 L 180 112 L 310 100 L 440 88" />

        {[
          { x: 50, y: 105, cls: "price" },
          { x: 180, y: 92, cls: "price" },
          { x: 310, y: 74, cls: "price" },
          { x: 440, y: 58, cls: "price" },
          { x: 50, y: 120, cls: "income" },
          { x: 180, y: 112, cls: "income" },
          { x: 310, y: 100, cls: "income" },
          { x: 440, y: 88, cls: "income" },
        ].map((p, idx) => (
          <circle key={idx} cx={p.x} cy={p.y} r="5" className={`pt ${p.cls}`} />
        ))}
      </svg>

      <div className="lineNote">
        Price growth (<b>7.1%</b>) significantly outstripping income growth (
        <b>4.4%</b>)
      </div>
    </div>
  );
}

export default function Dashboard() {
  return (
    <div className="dashWrap">
      <div className="dashTop">
        <Header />
        <Navbar />
      </div>

      <main className="dashMain">
        <section className="grid">
          {/* Affordability */}
          <CardLink to="/affordability" ariaLabel="Open affordability page">
            <div className="cardTop">
              <div className="cardTitle">
                <span className="iconBadge">🏠</span>
                Affordability Score
              </div>
            </div>

            <div className="split">
              <div className="bigLeft">
                <div className="bigValue">
                  64<span className="bigUnit">/100</span>
                </div>
                <Trend type="down" text="2.8% since last quarter" />
                <div className="subline">
                  Housing remains structurally unaffordable in Belgrade & Novi Sad.
                </div>
              </div>

              <div className="chartRight">
                <BarsAffordability />
              </div>
            </div>

            <div className="cardCtaRow">
              <span className="ctaBtn">Monitor</span>
            </div>
          </CardLink>

          {/* Legal Cleanliness */}
          <CardLink to="/legal-cleanliness" ariaLabel="Open legal cleanliness page">
            <div className="cardTop">
              <div className="cardTitle">
                <span className="iconBadge">📄</span>
                Legal Cleanliness
              </div>
              <Chip tone="ok">EU Benchmark • 6x</Chip>
            </div>

            <div className="split">
              <div className="chartLeft">
                <Donut
                  value={81.2}
                  label="fully verified"
                  sublabel="properties"
                  accent="var(--lav)"
                />
              </div>

              <div className="bigRight">
                {/* reduced ONLY this value size */}
                <div className="bigValue bigValueSm">81.2%</div>
                <div className="subline">81.2% of properties fully verified</div>
                <Trend type="up" text="+4.8% improvement" />
                <div className="chipRow">
                  <Chip>1,154 active disputes</Chip>
                  <Chip>143 under litigation</Chip>
                </div>
              </div>
            </div>

            <div className="cardCtaRow">
              <span className="ctaBtn">View Report</span>
            </div>
          </CardLink>

          {/* Subsidy */}
          <CardLink to="/subsidy" ariaLabel="Open subsidy page">
            <div className="cardTop">
              <div className="cardTitle">
                <span className="iconBadge">💶</span>
                Subsidy Effectiveness
              </div>
              <Chip tone="warn">Action Required</Chip>
            </div>

            <div className="split">
              <div className="chartLeft">
                <Donut
                  value={73.9}
                  label="utilized"
                  sublabel="of total"
                  accent="var(--gold)"
                />
              </div>

              <div className="bigRight">
                {/* reduced ONLY this value size */}
                <div className="bigValue bigValueSm">73.9%</div>
                <div className="subline">€72.9M of €98.5M utilized</div>
                <Trend type="warn" text="▲ 3.2% leakage detected" />
              </div>
            </div>

            <div className="cardCtaRow">
              <span className="ctaBtn">Review Subsidies</span>
            </div>
          </CardLink>

          {/* Bubble Risk */}
          <CardLink to="/bubble-risk" ariaLabel="Open bubble risk page">
            <div className="cardTop">
              <div className="cardTitle">
                <span className="iconBadge">📈</span>
                Bubble Risk Index
              </div>
              <Chip tone="warn">Action Required</Chip>
            </div>

            <BubbleLineChart />

            <div className="chipRow">
              <Chip>7.1% price growth</Chip>
              <Chip>4.4% income growth</Chip>
            </div>

            <div className="cardCtaRow">
              <span className="ctaBtn">Assess Risk</span>
            </div>
          </CardLink>
        </section>
      </main>

      <footer className="dashFooter">
        <div className="footLeft">© 2026 Serbia Land Registry. All rights reserved.</div>
        <div className="footLinks">
          <Link to="/privacy">Privacy Policy</Link>
          <span className="sep">|</span>
          <Link to="/terms">Terms of Use</Link>
        </div>
      </footer>
    </div>
  );
}

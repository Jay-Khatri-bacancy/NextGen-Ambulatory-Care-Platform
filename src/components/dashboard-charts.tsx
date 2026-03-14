"use client";

import { useEffect, useMemo, useState } from "react";

type StatusDatum = { label: string; value: number };

type TrendPoint = { label: string; value: number };

type DashboardChartsProps = {
  kpis: Array<{ label: string; value: number }>;
  appointmentStatus: StatusDatum[];
  claimStatus: StatusDatum[];
  appointmentsByDay: TrendPoint[];
  claimsAmountByMonth: TrendPoint[];
};

function maxValue(items: Array<{ value: number }>) {
  return Math.max(1, ...items.map((x) => x.value));
}

function linePath(points: TrendPoint[], width: number, height: number, pad: number) {
  if (!points.length) return "";
  const max = maxValue(points);
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;
  return points
    .map((p, idx) => {
      const x = pad + (idx / Math.max(1, points.length - 1)) * innerW;
      const y = pad + innerH - (p.value / max) * innerH;
      return `${idx === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");
}

export default function DashboardCharts({
  kpis,
  appointmentStatus,
  claimStatus,
  appointmentsByDay,
  claimsAmountByMonth,
}: DashboardChartsProps) {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setAnimate(true), 80);
    return () => clearTimeout(timer);
  }, []);

  const apptMax = useMemo(() => maxValue(appointmentStatus), [appointmentStatus]);
  const claimMax = useMemo(() => maxValue(claimStatus), [claimStatus]);

  const totalClaims = useMemo(
    () => Math.max(1, claimStatus.reduce((sum, item) => sum + item.value, 0)),
    [claimStatus],
  );

  const donutSegments = useMemo(() => {
    const colors = ["#06b6d4", "#2563eb", "#0ea5a2", "#7c3aed"];
    return claimStatus.reduce<Array<{ label: string; value: number; color: string; start: number; end: number }>>(
      (acc, item, idx) => {
        const start = acc.length ? acc[acc.length - 1].end : 0;
        const pct = (item.value / totalClaims) * 100;
        acc.push({
          label: item.label,
          value: item.value,
          color: colors[idx % colors.length],
          start,
          end: start + pct,
        });
        return acc;
      },
      [],
    );
  }, [claimStatus, totalClaims]);

  const donutBg = useMemo(() => {
    const chunks = donutSegments.map((s) => `${s.color} ${s.start}% ${s.end}%`);
    return `conic-gradient(${chunks.join(", ")})`;
  }, [donutSegments]);

  const dayLine = useMemo(() => linePath(appointmentsByDay, 420, 180, 20), [appointmentsByDay]);
  const claimLine = useMemo(() => linePath(claimsAmountByMonth, 420, 180, 20), [claimsAmountByMonth]);

  return (
    <section className="chart-grid">
      <article className="chart-card hover-lift">
        <h3>KPI Snapshot</h3>
        <div className="kpi-mini-grid">
          {kpis.map((kpi) => (
            <div key={kpi.label} className="kpi-mini-item">
              <p>{kpi.label}</p>
              <strong>{kpi.value}</strong>
            </div>
          ))}
        </div>
      </article>

      <article className="chart-card hover-lift">
        <h3>Appointment Status Mix</h3>
        <div className="bar-stack">
          {appointmentStatus.map((item) => {
            const pct = Math.round((item.value / apptMax) * 100);
            return (
              <div key={item.label} className="bar-row">
                <span>{item.label}</span>
                <div className="bar-track">
                  <div className="bar-fill bar-fill-a" style={{ width: animate ? `${pct}%` : "0%" }} />
                </div>
                <strong>{item.value}</strong>
              </div>
            );
          })}
        </div>
      </article>

      <article className="chart-card hover-lift">
        <h3>Claims Status Mix</h3>
        <div className="bar-stack">
          {claimStatus.map((item) => {
            const pct = Math.round((item.value / claimMax) * 100);
            return (
              <div key={item.label} className="bar-row">
                <span>{item.label}</span>
                <div className="bar-track">
                  <div className="bar-fill bar-fill-b" style={{ width: animate ? `${pct}%` : "0%" }} />
                </div>
                <strong>{item.value}</strong>
              </div>
            );
          })}
        </div>
      </article>

      <article className="chart-card hover-lift">
        <h3>Appointments - Last 7 Days</h3>
        <svg className="line-chart" viewBox="0 0 420 180" role="img" aria-label="Appointments trend">
          <path d={dayLine} className={`line-path ${animate ? "draw" : ""}`} />
        </svg>
        <div className="line-labels">
          {appointmentsByDay.map((x) => (
            <span key={x.label}>{x.label}</span>
          ))}
        </div>
      </article>

      <article className="chart-card hover-lift">
        <h3>Claims Amount - Last 6 Months</h3>
        <svg className="line-chart" viewBox="0 0 420 180" role="img" aria-label="Claims amount trend">
          <path d={claimLine} className={`line-path alt ${animate ? "draw" : ""}`} />
        </svg>
        <div className="line-labels">
          {claimsAmountByMonth.map((x) => (
            <span key={x.label}>{x.label}</span>
          ))}
        </div>
      </article>

      <article className="chart-card hover-lift">
        <h3>Claims Distribution</h3>
        <div className="donut-wrap">
          <div className="donut" style={{ background: donutBg, transform: animate ? "scale(1)" : "scale(0.8)" }}>
            <div className="donut-inner">{totalClaims}</div>
          </div>
          <div className="donut-legend">
            {donutSegments.map((seg) => (
              <div key={seg.label}>
                <i style={{ background: seg.color }} />
                <span>{seg.label}</span>
                <strong>{seg.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </article>
    </section>
  );
}


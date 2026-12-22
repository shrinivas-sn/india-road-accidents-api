import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import snapshot from '../generated/snapshot.json';
import CodeSnippet from '../components/CodeSnippet';
import CustomSelect from '../components/CustomSelect';
import { useSiteOrigin } from '../lib/site';

const YEARS = snapshot.meta.availability.accidents;
const METRICS = [
  { value: 'killed', label: 'Killed' },
  { value: 'killed_per_lakh', label: 'Killed per lakh people' },
];
const number = (v) => (v === null ? 'Not published' : v.toLocaleString('en-US'));

function Bars({ rows, value }) {
  const top = Math.max(...rows.map((r) => r[value]));
  return (
    <ul className="bar-list">
      {rows.map((r) => (
        <li key={r.label}>
          <span className="bar-label">
            <span>{r.label}</span>
            <span>{number(r[value])}</span>
          </span>
          <span className="bar-track" aria-hidden="true">
            <span className="bar-fill" style={{ display: 'block', width: `${(r[value] / top) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function HomePage() {
  const origin = useSiteOrigin();
  const [year, setYear] = useState(2024);
  const [metric, setMetric] = useState('killed');
  const [sort, setSort] = useState({ column: 'state', down: false });

  const rows = snapshot.accidents.filter((r) => r.year === year);
  const india = rows.find((r) => r.state_slug === 'india');
  const india2024 = snapshot.accidents.find((r) => r.state_slug === 'india' && r.year === 2024);
  // Places without a figure always sort last.
  const places = rows
    .filter((r) => r !== india)
    .sort((a, b) => {
      const x = a[sort.column];
      const y = b[sort.column];
      if (x === null || y === null) return (x === null) - (y === null);
      const order = typeof x === 'string' ? x.localeCompare(y, 'en') : x - y;
      return sort.down ? -order : order;
    });
  const metricLabel = METRICS.find((m) => m.value === metric).label;
  const columns = [
    ['state', 'State or union territory', ''],
    ['accidents', 'Accidents', 'num'],
    [metric, metricLabel, 'num'],
  ];
  const sortBy = (column) =>
    setSort((s) => ({ column, down: s.column === column ? !s.down : column !== 'state' }));
  const pickMetric = (next) => {
    const value = next || 'killed';
    setSort((s) => (s.column === metric ? { ...s, column: value } : s));
    setMetric(value);
  };

  return (
    <div className="page-stack">
      <section className="card">
        <h1>India road accident data: accidents, deaths and injuries</h1>
        <p className="hero-lead">
          Official Ministry of Road Transport and Highways figures for 36 states and union territories and 50 cities, as
          a free JSON API with no key.
        </p>
        <h2>India, 2024</h2>
        <div className="stone-grid">
          {[['Accidents', india2024.accidents], ['Killed', india2024.killed], ['Injured', india2024.injured]].map(
            ([label, value]) => (
              <div className="stone" key={label}>
                <span className="stone-cap">{label}</span>
                <span className="stone-num">{number(value)}</span>
              </div>
            ),
          )}
        </div>
      </section>

      <section className="card">
        <h2>States and union territories</h2>
        <p className="section-sub">Counts follow population and traffic. Compare states with the per lakh figure.</p>
        <div className="lookup-form">
          <CustomSelect id="home-year" label="Year" value={String(year)} onChange={(v) => setYear(Number(v) || 2024)}
            options={YEARS.map(String)} placeholder="Latest (2024)" />
          <CustomSelect id="home-metric" label="Show" value={metric} onChange={pickMetric} options={METRICS}
            placeholder="Killed" />
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                {columns.map(([column, label, className]) => (
                  <th key={column} className={className}
                    aria-sort={sort.column === column ? (sort.down ? 'descending' : 'ascending') : 'none'}>
                    <button type="button" className="sort-btn" onClick={() => sortBy(column)}>
                      {label}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[india, ...places].map((r) => (
                <tr key={r.state_slug} className={r === india ? 'total-row' : undefined}>
                  <td>{r.state}</td>
                  <td className="num">{number(r.accidents)}</td>
                  <td className="num">{number(r[metric])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="split-grid">
        <div className="card">
          <h2>Causes, India 2024</h2>
          <p className="section-sub">
            People killed, as recorded by police. &apos;Others&apos; is everything outside the five named violations.
          </p>
          <Bars value="killed" rows={snapshot.causes.map((r) => ({ label: r.cause_label, killed: r.killed }))} />
        </div>
        <div className="card">
          <h2>Time of day, India 2024</h2>
          <p className="section-sub">Accidents in each three-hour slot.</p>
          <Bars value="accidents"
            rows={snapshot.timeOfDay.map((r) => ({
              label: r.slot === 'unknown' ? 'Time not recorded' : `${r.slot} hours`,
              accidents: r.accidents,
            }))} />
        </div>
      </section>

      <section className="split-grid">
        <div className="card">
          <h2>Road users killed, India 2024</h2>
          <Bars value="killed" rows={snapshot.roadUsers.map((r) => ({ label: r.road_user_label, killed: r.killed }))} />
        </div>
        <div className="card">
          <h2>Get these figures as JSON</h2>
          <CodeSnippet language="bash" code={`curl -s "${origin}/v1/accidents?state=karnataka&year=2024"`} />
          <p className="section-sub">
            See the <Link to="/docs">API docs</Link> or try the <Link to="/playground">playground</Link>.
          </p>
        </div>
      </section>
    </div>
  );
}

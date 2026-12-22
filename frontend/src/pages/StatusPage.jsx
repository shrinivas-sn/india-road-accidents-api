import React, { useEffect, useRef, useState } from 'react';
import JsonViewer from '../components/JsonViewer';
import { DISPLAY_UPDATED } from '../content/site';
import snapshot from '../generated/snapshot.json';

export default function StatusPage() {
  const [health, setHealth] = useState(null);
  const [checking, setChecking] = useState(false);
  const abortRef = useRef(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function runHealthCheck() {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setChecking(true);
    try {
      const res = await fetch('/health', { signal: ctrl.signal });
      setHealth({ status: res.status, payload: await res.json() });
    } catch (err) {
      if (err.name !== 'AbortError') setHealth({ status: 'error', payload: { message: err.message } });
    } finally {
      if (abortRef.current === ctrl) setChecking(false);
    }
  }

  return (
    <div className="page-stack">
      <section className="card">
        <h1>Dataset &amp; Service Status</h1>
        <p className="hero-lead">
          Yearly totals 2019 to 2024, national figures from 1970, and breakdowns for 2022 and 2024, served as stored
          JSON. New years are added when the ministry publishes them.
        </p>
        <p className="about-updated">{`Last updated: ${DISPLAY_UPDATED}`}</p>
        <div className="status-actions">
          <button type="button" className="btn-primary" onClick={runHealthCheck} disabled={checking}>
            {checking ? 'Checking /health...' : 'Check Live /health'}
          </button>
          <span className="mono">{`Source tables saved: ${snapshot.meta.latest_fetched_at.slice(0, 10)}`}</span>
        </div>
        {health ? (
          <div className="response-panel">
            <div className="response-head">
              <strong>Live /health response</strong>
              <span className="mono">{`HTTP ${health.status}`}</span>
            </div>
            <JsonViewer data={health.payload} />
          </div>
        ) : null}
      </section>
      <section className="card">
        <h2>Source tables</h2>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr><th>Table on data.gov.in</th><th>Updated there</th></tr>
            </thead>
            <tbody>
              {snapshot.meta.sources.map((s) => (
                <tr key={s.id}><td>{s.title}</td><td className="mono">{s.updated.slice(0, 10)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

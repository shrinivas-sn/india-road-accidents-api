import React from 'react';
import CodeSnippet from '../components/CodeSnippet';
import identity from '../content/identity.json';
import { API_ENDPOINTS, API_ERRORS, AVAILABILITY } from '../content/apiReference';
import { useSiteOrigin } from '../lib/site';

function Table({ head, rows }) {
  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>{head.map((h) => <th key={h}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join('|')}>{row.map((cell) => <td key={cell}>{cell}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function DocsPage() {
  const origin = useSiteOrigin();
  return (
    <div className="page-stack">
      <section className="card">
        <h1>API Documentation</h1>
        <p className="hero-lead">
          Data routes live under <code>/v1</code>, need no API key, return <code>Access-Control-Allow-Origin: *</code>,
          and allow 100 requests per 15 minutes per IP address on each server instance.
        </p>
      </section>
      <section className="card">
        <h2>Endpoints</h2>
        {API_ENDPOINTS.map((ep) => (
          <article key={ep.path} className="doc-endpoint">
            <h3><code>{`${ep.method} ${ep.path}`}</code></h3>
            <p>{ep.summary}</p>
            <p className="mono">{`Params: ${ep.query}`}</p>
            <CodeSnippet language="bash" code={`curl -s "${origin}${ep.example}"`} />
          </article>
        ))}
      </section>
      <section className="card">
        <h2>Years available</h2>
        <Table head={['Figures', 'Years']} rows={AVAILABILITY} />
      </section>
      <section className="card">
        <h2>Errors</h2>
        <Table head={['Status', 'Code', 'When']} rows={API_ERRORS} />
      </section>
      <section className="card">
        <h2>What this does not cover</h2>
        <ul className="about-list">
          {identity.project.notProvided.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </section>
    </div>
  );
}

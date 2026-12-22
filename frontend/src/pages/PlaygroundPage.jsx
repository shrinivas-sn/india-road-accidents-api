import React, { useEffect, useRef, useState } from 'react';
import snapshot from '../generated/snapshot.json';
import CodeSnippet from '../components/CodeSnippet';
import CustomSelect from '../components/CustomSelect';
import JsonViewer from '../components/JsonViewer';
import { useSiteOrigin } from '../lib/site';

const { availability } = snapshot.meta;
const options = (list) => list.map((p) => ({ value: p.slug, label: p.name }));
const STATES = [{ value: 'all', label: 'All states' }, ...options(snapshot.states)];
const CITIES = [{ value: 'all', label: 'All cities' }, ...options(snapshot.cities)];
const CAUSES = snapshot.causes.map((r) => ({ value: r.cause, label: r.cause_label }));
const USERS = snapshot.roadUsers.map((r) => ({ value: r.road_user, label: r.road_user_label }));
const MONTHS = Array.from({ length: 12 }, (_, i) => String(i + 1));
const YEARS = availability.national.map(String);

// The controls each endpoint takes.
const ENDPOINTS = {
  '/v1/accidents': ['state', 'year'],
  '/v1/causes': ['state', 'city', 'year', 'cause'],
  '/v1/time-of-day': ['state', 'year'],
  '/v1/months': ['state', 'year', 'month'],
  '/v1/road-users': ['state', 'year', 'road_user'],
  '/v1/national': ['from', 'to'],
  '/v1/cities': ['state'],
  '/v1/states': [],
  '/v1/meta': [],
  '/health': [],
};

function yearsFor(endpoint, values) {
  if (endpoint === '/v1/causes')
    return availability.causes[values.city ? 'city' : values.state ? 'state' : 'india'].map(String);
  const name = endpoint.slice('/v1/'.length);
  return (availability[name] ?? availability.accidents).map(String);
}

export default function PlaygroundPage() {
  const origin = useSiteOrigin();
  const [endpoint, setEndpoint] = useState('/v1/accidents');
  const [values, setValues] = useState({});
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const controls = ENDPOINTS[endpoint];
  const set = (name) => (value) =>
    setValues((v) => {
      const next = { ...v, [name]: value };
      // state and city cannot be sent together; a new area may not have the chosen year.
      if (name === 'city' && value) next.state = '';
      if (name === 'state' && value) next.city = '';
      if (name === 'city' || name === 'state') next.year = '';
      return next;
    });
  const query = new URLSearchParams(controls.filter((n) => values[n]).map((n) => [n, values[n]])).toString();
  const requestPath = query ? `${endpoint}?${query}` : endpoint;

  async function send(e) {
    e.preventDefault();
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setLoading(true);
    try {
      const res = await fetch(requestPath, { signal: ctrl.signal });
      setResponse({ status: res.status, body: await res.json() });
    } catch (err) {
      if (err.name !== 'AbortError')
        setResponse({ status: null, body: { success: false, error: { code: 'NETWORK_ERROR', message: err.message } } });
    } finally {
      if (abortRef.current === ctrl) setLoading(false);
    }
  }

  const select = (name, label, list, placeholder) =>
    controls.includes(name) ? (
      <CustomSelect id={`pg-${name}`} label={label} value={values[name] ?? ''} onChange={set(name)} options={list}
        placeholder={placeholder} />
    ) : null;

  return (
    <div className="page-stack">
      <section className="card">
        <h1>API Playground</h1>
        <p className="hero-lead">Pick an endpoint and filters, then send the request from your browser.</p>
        <form className="playground-form" onSubmit={send}>
          <CustomSelect id="pg-endpoint" label="Endpoint" value={endpoint}
            onChange={(v) => { setEndpoint(v || '/v1/accidents'); setValues({}); setResponse(null); }}
            options={Object.keys(ENDPOINTS)} placeholder="/v1/accidents" />
          {select('state', 'State', STATES, 'India')}
          {select('city', 'City', CITIES, 'None')}
          {select('year', 'Year', yearsFor(endpoint, values), 'All years')}
          {select('month', 'Month', MONTHS, 'All months')}
          {select('cause', 'Cause', CAUSES, 'All causes')}
          {select('road_user', 'Road user', USERS, 'All road users')}
          {select('from', 'From year', YEARS, '1970')}
          {select('to', 'To year', YEARS, '2024')}
          <div className="lookup-submit">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Sending...' : 'Send Request'}
            </button>
          </div>
        </form>
        <CodeSnippet language="bash" code={`curl -s "${origin}${requestPath}"`} />
        {response ? (
          <div className="response-panel">
            <div className="response-head">
              <strong>Response</strong>
              {response.status ? <span className="mono">{`HTTP ${response.status}`}</span> : null}
            </div>
            <JsonViewer data={response.body} />
          </div>
        ) : (
          <p className="section-sub">Send the request to see the live JSON response.</p>
        )}
      </section>
    </div>
  );
}

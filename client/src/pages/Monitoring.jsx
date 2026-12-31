import { useEffect, useState } from 'react';
import { Activity, AlertTriangle, Check, RefreshCw, Search } from 'lucide-react';
import api from '../lib/api';
import PageHeader from '../components/PageHeader';
import Status from '../components/Status';

export default function Monitoring() {
  const [services, setServices] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [selected, setSelected] = useState('');
  const [form, setForm] = useState({ cpu: 35, memory: 45, uptime: 99.9, status: 'Operational' });
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);

  async function load() {
    try {
      const [s, a, l] = await Promise.all([api.get('/services'), api.get('/alerts'), api.get('/logs')]);
      setServices(s.data); setAlerts(a.data); setLogs(l.data);
      if (!selected && s.data.length) {
        setSelected(s.data[0]._id);
        setForm({ cpu: s.data[0].cpu, memory: s.data[0].memory, uptime: s.data[0].uptime, status: s.data[0].status });
      }
      setError('');
    } catch (e) { setError(e.response?.data?.message || 'Could not load monitoring data.'); }
  }
  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (!autoRefresh) return undefined;
    const timer = setInterval(async () => {
      try { await api.post('/metrics/refresh'); await load(); }
      catch (e) { setError(e.response?.data?.message || 'Automatic refresh failed.'); }
    }, 30000);
    return () => clearInterval(timer);
  }, [autoRefresh]);
  function chooseService(id) {
    setSelected(id);
    const service = services.find(item => item._id === id);
    if (service) setForm({ cpu: service.cpu, memory: service.memory, uptime: service.uptime, status: service.status });
  }
  async function saveMetrics(e) {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    try { await api.patch(`/services/${selected}/metrics`, form); setMessage('Monitoring values updated. Threshold alerts were evaluated.'); await load(); }
    catch (e) { setError(e.response?.data?.message || 'Could not update metrics.'); }
    finally { setBusy(false); }
  }
  async function refresh() {
    setBusy(true); setError(''); setMessage('');
    try { await api.post('/metrics/refresh'); await load(); setMessage('Demo metrics refreshed successfully.'); }
    catch (e) { setError(e.response?.data?.message || 'Refresh failed.'); }
    finally { setBusy(false); }
  }
  async function acknowledge(id) {
    try { await api.patch(`/alerts/${id}/acknowledge`); await load(); }
    catch (e) { setError(e.response?.data?.message || 'Could not acknowledge alert.'); }
  }
  const visibleLogs = logs.filter(log => `${log.action} ${log.details} ${log.actor?.name || ''}`.toLowerCase().includes(search.toLowerCase()));
  return <>
    <PageHeader title="Monitoring & operations" subtitle="Inspect simulated telemetry, acknowledge alerts and review the activity trail." action={<div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}><label className="muted small"><input type="checkbox" checked={autoRefresh} onChange={e => setAutoRefresh(e.target.checked)} /> Auto-refresh every 30s</label><button className="btn btn-primary" onClick={refresh} disabled={busy}><RefreshCw size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />Refresh demo metrics</button></div>} />
    <div className="notice">Demo environment: telemetry is simulated for this assessment. No real cloud server is being monitored.</div>
    {error && <div className="notice error">{error}</div>}{message && <div className="notice">{message}</div>}
    <div className="content-grid">
      <section className="panel">
        <div className="panel-head"><h2 className="panel-title">Manual simulation controls</h2><Activity size={17}/></div>
        {services.length === 0 ? <div className="empty">Add a service first to simulate its metrics.</div> : <form onSubmit={saveMetrics}>
          <div className="field"><label>Service</label><select value={selected} onChange={e => chooseService(e.target.value)}>{services.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}</select></div>
          {[['cpu','CPU usage (%)'],['memory','Memory usage (%)'],['uptime','Uptime (%)']].map(([key,label]) => <div className="field" key={key}><label>{label}: {form[key]}</label><input type="range" min="0" max="100" step="0.1" value={form[key]} onChange={e => setForm({ ...form, [key]: Number(e.target.value) })}/></div>)}
          <div className="field"><label>Service status</label><select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}><option>Operational</option><option>Degraded</option><option>Down</option></select></div>
          <button className="btn btn-primary" disabled={busy || !selected}>Apply simulated values</button>
        </form>}
      </section>
      <section className="panel">
        <div className="panel-head"><h2 className="panel-title">Service telemetry</h2><span className="muted small">Current values</span></div>
        {services.length === 0 ? <div className="empty">No services registered.</div> : <div className="table-wrap"><table><thead><tr><th>Service</th><th>CPU</th><th>Memory</th><th>Status</th></tr></thead><tbody>{services.map(s => <tr key={s._id}><td><strong>{s.name}</strong><div className="muted small">{s.environment}</div></td><td>{s.cpu}%</td><td>{s.memory}%</td><td><Status value={s.status}/></td></tr>)}</tbody></table></div>}
      </section>
    </div>
    <section className="panel" style={{ marginBottom: 17 }}>
      <div className="panel-head"><h2 className="panel-title">Alerts</h2><span className="muted small">{alerts.filter(a => !a.acknowledged).length} unacknowledged</span></div>
      {alerts.length === 0 ? <div className="empty"><Check size={18}/> No alerts. Trigger a threshold to test alert generation.</div> : <div className="table-wrap"><table><thead><tr><th>Alert</th><th>Service</th><th>Severity</th><th>Created</th><th>State</th><th>Action</th></tr></thead><tbody>{alerts.map(a => <tr key={a._id}><td><strong>{a.type}</strong><div className="muted small">{a.message}</div></td><td>{a.service?.name || 'Unknown'}</td><td><Status value={a.severity}/></td><td>{new Date(a.createdAt).toLocaleString()}</td><td>{a.acknowledged ? 'Acknowledged' : 'Needs attention'}</td><td>{!a.acknowledged && <button className="btn" onClick={() => acknowledge(a._id)}>Acknowledge</button>}</td></tr>)}</tbody></table></div>}
    </section>
    <section className="panel">
      <div className="panel-head"><h2 className="panel-title">System activity logs</h2><div style={{ position: 'relative', maxWidth: 260, width: '100%' }}><Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: '#8293aa' }}/><input className="search" style={{ paddingLeft: 31 }} placeholder="Search activity…" value={search} onChange={e => setSearch(e.target.value)}/></div></div>
      {visibleLogs.length === 0 ? <div className="empty"><AlertTriangle size={17}/> No matching activity records.</div> : visibleLogs.map(log => <div className="activity" key={log._id}><span className="activity-dot"/><div><strong style={{ fontSize: 12 }}>{log.action}</strong><div className="muted small">{log.details} · {log.actor?.name || 'System'}</div></div><span className="muted small" style={{ marginLeft: 'auto' }}>{new Date(log.createdAt).toLocaleString()}</span></div>)}
    </section>
  </>;
}

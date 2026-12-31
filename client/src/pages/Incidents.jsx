import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import api from '../lib/api';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import Status from '../components/Status';

const blank = { title: '', description: '', severity: 'Medium', service: '', assignedTo: '' };
export default function Incidents() {
  const [items, setItems] = useState([]); const [services, setServices] = useState([]); const [users, setUsers] = useState([]);
  const [open, setOpen] = useState(false); const [form, setForm] = useState(blank); const [error, setError] = useState(''); const [filter, setFilter] = useState('All');
  async function load() { try { const [i, s, u] = await Promise.all([api.get('/incidents'), api.get('/services'), api.get('/users')]); setItems(i.data); setServices(s.data); setUsers(u.data); } catch (e) { setError(e.response?.data?.message || 'Could not load incidents'); } }
  useEffect(() => { load(); }, []);
  async function save(e) { e.preventDefault(); setError(''); try { await api.post('/incidents', { ...form, service: form.service || null, assignedTo: form.assignedTo || null }); setOpen(false); setForm(blank); load(); } catch (e) { setError(e.response?.data?.message || 'Could not create incident'); } }
  async function update(id, updates) { try { await api.patch(`/incidents/${id}`, updates); load(); } catch (e) { setError(e.response?.data?.message || 'Update failed'); } }
  const visible = items.filter(i => filter === 'All' || i.status === filter);
  return <>
    <PageHeader title="Incident management" subtitle="Record service disruptions, assign owners and track resolution." action={<button className="btn btn-primary" onClick={() => setOpen(true)}><Plus size={14} style={{ verticalAlign: 'middle', marginRight: 5 }}/>Report incident</button>}/>
    {error && <div className="notice error">{error}</div>}
    <section className="panel"><div className="toolbar"><select className="search" style={{ maxWidth: 190 }} value={filter} onChange={e => setFilter(e.target.value)}><option>All</option><option>Open</option><option>Investigating</option><option>Resolved</option></select><span className="muted small">{visible.length} incidents</span></div>
      <div className="table-wrap"><table><thead><tr><th>Incident</th><th>Service</th><th>Assignee</th><th>Severity</th><th>Status</th><th>Reported</th><th>Workflow</th></tr></thead><tbody>{visible.map(i => <tr key={i._id}><td><strong>{i.title}</strong><div className="muted" style={{ fontSize: 10, marginTop: 4 }}>{i.description}</div></td><td>{i.service?.name || 'Unassigned'}</td><td>{i.assignedTo?.name || 'Unassigned'}</td><td><Status value={i.severity}/></td><td><Status value={i.status}/></td><td>{new Date(i.createdAt).toLocaleDateString()}</td><td>{i.status !== 'Resolved' && <select className="search" style={{ padding: 7, minWidth: 125 }} value={i.status} onChange={e => update(i._id, { status: e.target.value })}><option>Open</option><option>Investigating</option><option>Resolved</option></select>}</td></tr>)}</tbody></table>{visible.length === 0 && <div className="empty">No incidents in this view.</div>}</div>
    </section>
    {open && <Modal title="Report an incident" onClose={() => setOpen(false)}><form onSubmit={save}><div className="field"><label>Incident title *</label><input required maxLength="140" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="API response time elevated"/></div><div className="field"><label>Description</label><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe the observed impact and symptoms…"/></div><div className="field"><label>Severity</label><select value={form.severity} onChange={e => setForm({ ...form, severity: e.target.value })}><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select></div><div className="field"><label>Related service</label><select value={form.service} onChange={e => setForm({ ...form, service: e.target.value })}><option value="">Not linked</option>{services.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}</select></div><div className="field"><label>Assign to</label><select value={form.assignedTo} onChange={e => setForm({ ...form, assignedTo: e.target.value })}><option value="">Unassigned</option>{users.map(u => <option key={u._id} value={u._id}>{u.name} ({u.role})</option>)}</select></div>{error && <div className="notice error">{error}</div>}<button className="btn btn-primary">Create incident</button></form></Modal>}
  </>;
}

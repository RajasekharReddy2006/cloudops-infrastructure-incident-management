import Incident from '../models/Incident.js';
import { writeLog } from '../utils/log.js';

export async function listIncidents(req, res, next) {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.severity) filter.severity = req.query.severity;
    const incidents = await Incident.find(filter).populate('service', 'name status').populate('createdBy', 'name email').populate('assignedTo', 'name email').sort({ createdAt: -1 }).limit(100);
    res.json(incidents);
  } catch (error) { next(error); }
}
export async function createIncident(req, res, next) {
  try {
    const { title, description, severity, service, assignedTo } = req.body;
    if (!title?.trim()) return res.status(400).json({ message: 'Incident title is required' });
    const incident = await Incident.create({ title: title.trim(), description, severity, service: service || null, assignedTo: assignedTo || null, createdBy: req.user._id });
    await writeLog('Incident created', incident.title, req.user._id);
    res.status(201).json(await incident.populate('service', 'name status').then(doc => doc.populate('assignedTo', 'name email')));
  } catch (error) { next(error); }
}
export async function updateIncident(req, res, next) {
  try {
    const updates = {};
    for (const key of ['title', 'description', 'severity', 'status', 'service', 'assignedTo']) if (req.body[key] !== undefined) updates[key] = req.body[key];
    if (updates.status === 'Resolved') updates.resolvedAt = new Date();
    const incident = await Incident.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).populate('service', 'name status').populate('assignedTo', 'name email');
    if (!incident) return res.status(404).json({ message: 'Incident not found' });
    await writeLog('Incident updated', `${incident.title}: ${incident.status}`, req.user._id);
    res.json(incident);
  } catch (error) { next(error); }
}

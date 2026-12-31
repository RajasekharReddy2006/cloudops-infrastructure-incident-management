import Service from '../models/Service.js';
import Alert from '../models/Alert.js';
import { writeLog } from '../utils/log.js';

async function createThresholdAlerts(service) {
  const candidates = [];
  if (service.status === 'Down') candidates.push({ type: 'Service down', severity: 'Critical', message: `${service.name} is marked Down.` });
  if (service.cpu >= 90) candidates.push({ type: 'High CPU', severity: 'Critical', message: `${service.name} CPU usage is ${service.cpu}%.` });
  if (service.memory >= 90) candidates.push({ type: 'High memory', severity: 'Critical', message: `${service.name} memory usage is ${service.memory}%.` });
  if (service.status === 'Degraded' && service.cpu < 90 && service.memory < 90) candidates.push({ type: 'Degraded service', severity: 'Warning', message: `${service.name} is reporting degraded health.` });
  for (const candidate of candidates) {
    const exists = await Alert.findOne({ service: service._id, type: candidate.type, acknowledged: false });
    if (!exists) await Alert.create({ service: service._id, ...candidate });
  }
}

// Demo-only telemetry generator. It does not connect to real cloud infrastructure.
export async function simulateMetrics(req, res, next) {
  try {
    const services = await Service.find();
    const updated = [];
    for (const service of services) {
      const cpu = Math.max(1, Math.min(100, Math.round(service.cpu + (Math.random() * 24 - 12))));
      const memory = Math.max(1, Math.min(100, Math.round(service.memory + (Math.random() * 16 - 8))));
      const status = service.status === 'Down' ? 'Down' : cpu >= 90 || memory >= 90 ? 'Degraded' : 'Operational';
      const result = await Service.findByIdAndUpdate(service._id, { cpu, memory, status }, { new: true, runValidators: true });
      updated.push(result);
      await createThresholdAlerts(result);
    }
    await writeLog('Metrics refreshed', `${updated.length} service metrics updated using demo simulation`, req.user._id);
    res.json({ message: 'Demo metrics refreshed', services: updated });
  } catch (error) { next(error); }
}

export async function updateManualMetrics(req, res, next) {
  try {
    const { cpu, memory, uptime, status } = req.body;
    const updates = {};
    for (const [key, value] of Object.entries({ cpu, memory, uptime })) {
      if (value !== undefined) {
        const number = Number(value);
        if (!Number.isFinite(number) || number < 0 || number > 100) return res.status(400).json({ message: `${key} must be a number between 0 and 100` });
        updates[key] = number;
      }
    }
    if (status !== undefined) {
      if (!['Operational', 'Degraded', 'Down'].includes(status)) return res.status(400).json({ message: 'Invalid service status' });
      updates.status = status;
    }
    if (updates.status !== 'Down' && ((updates.cpu ?? 0) >= 90 || (updates.memory ?? 0) >= 90)) updates.status = 'Degraded';
    if (!Object.keys(updates).length) return res.status(400).json({ message: 'Provide at least one metric or status to update' });
    const service = await Service.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!service) return res.status(404).json({ message: 'Service not found' });
    await createThresholdAlerts(service);
    await writeLog('Metrics manually updated', `${service.name}: ${JSON.stringify(updates)}`, req.user._id);
    res.json(service);
  } catch (error) { next(error); }
}

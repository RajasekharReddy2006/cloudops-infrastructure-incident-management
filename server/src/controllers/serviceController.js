import Service from '../models/Service.js';
import { writeLog } from '../utils/log.js';

export async function listServices(req, res, next) {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.search) filter.name = { $regex: req.query.search, $options: 'i' };
    res.json(await Service.find(filter).sort({ createdAt: -1 }).limit(100));
  } catch (error) { next(error); }
}
export async function createService(req, res, next) {
  try {
    const { name, environment, endpoint } = req.body;
    if (!name?.trim()) return res.status(400).json({ message: 'Service name is required' });
    const service = await Service.create({ name: name.trim(), environment, endpoint, owner: req.user._id });
    await writeLog('Service created', service.name, req.user._id);
    res.status(201).json(service);
  } catch (error) { next(error); }
}
export async function updateService(req, res, next) {
  try {
    const allowed = ['name', 'environment', 'endpoint', 'status', 'cpu', 'memory', 'uptime'];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    const service = await Service.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!service) return res.status(404).json({ message: 'Service not found' });
    await writeLog('Service updated', service.name, req.user._id);
    res.json(service);
  } catch (error) { next(error); }
}
export async function deleteService(req, res, next) {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });
    await writeLog('Service deleted', service.name, req.user._id);
    res.json({ message: 'Service deleted' });
  } catch (error) { next(error); }
}

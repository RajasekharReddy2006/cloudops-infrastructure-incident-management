import Deployment from '../models/Deployment.js';
import { writeLog } from '../utils/log.js';

export async function listDeployments(req, res, next) {
  try { res.json(await Deployment.find().populate('service', 'name').populate('deployedBy', 'name').sort({ createdAt: -1 }).limit(100)); }
  catch (error) { next(error); }
}
export async function createDeployment(req, res, next) {
  try {
    const { service, version, environment, status, notes } = req.body;
    if (!service || !version?.trim()) return res.status(400).json({ message: 'Service and version are required' });
    const deployment = await Deployment.create({ service, version: version.trim(), environment, status, notes, deployedBy: req.user._id });
    await writeLog('Deployment recorded', `Version ${version}`, req.user._id);
    res.status(201).json(await deployment.populate('service', 'name'));
  } catch (error) { next(error); }
}

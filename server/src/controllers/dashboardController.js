import Service from '../models/Service.js';
import Incident from '../models/Incident.js';
import Deployment from '../models/Deployment.js';
import ActivityLog from '../models/ActivityLog.js';

export async function dashboard(req, res, next) {
  try {
    const [services, openIncidents, criticalIncidents, deployments, recentLogs] = await Promise.all([
      Service.countDocuments(),
      Incident.countDocuments({ status: { $ne: 'Resolved' } }),
      Incident.countDocuments({ severity: 'Critical', status: { $ne: 'Resolved' } }),
      Deployment.countDocuments({ status: 'Successful' }),
      ActivityLog.find().populate('actor', 'name').sort({ createdAt: -1 }).limit(8)
    ]);
    const serviceHealth = await Service.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
    res.json({ stats: { services, openIncidents, criticalIncidents, successfulDeployments: deployments }, serviceHealth, recentLogs });
  } catch (error) { next(error); }
}

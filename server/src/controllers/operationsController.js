import ActivityLog from '../models/ActivityLog.js';
import Alert from '../models/Alert.js';
import { writeLog } from '../utils/log.js';

export async function listLogs(req, res, next) {
  try {
    const filter = {};
    if (req.query.search) filter.$or = [
      { action: { $regex: req.query.search, $options: 'i' } },
      { details: { $regex: req.query.search, $options: 'i' } }
    ];
    res.json(await ActivityLog.find(filter).populate('actor', 'name email').sort({ createdAt: -1 }).limit(200));
  } catch (error) { next(error); }
}

export async function listAlerts(req, res, next) {
  try {
    const filter = {};
    if (req.query.acknowledged !== undefined) filter.acknowledged = req.query.acknowledged === 'true';
    res.json(await Alert.find(filter).populate('service', 'name status').populate('acknowledgedBy', 'name').sort({ createdAt: -1 }).limit(200));
  } catch (error) { next(error); }
}

export async function acknowledgeAlert(req, res, next) {
  try {
    const alert = await Alert.findByIdAndUpdate(req.params.id, {
      acknowledged: true,
      acknowledgedBy: req.user._id,
      acknowledgedAt: new Date()
    }, { new: true, runValidators: true }).populate('service', 'name status').populate('acknowledgedBy', 'name');
    if (!alert) return res.status(404).json({ message: 'Alert not found' });
    await writeLog('Alert acknowledged', alert.message, req.user._id);
    res.json(alert);
  } catch (error) { next(error); }
}

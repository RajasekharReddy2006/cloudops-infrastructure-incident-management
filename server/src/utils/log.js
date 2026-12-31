import ActivityLog from '../models/ActivityLog.js';

export async function writeLog(action, details, actor) {
  try { await ActivityLog.create({ action, details, actor }); }
  catch (error) { console.error('Could not save activity log:', error.message); }
}

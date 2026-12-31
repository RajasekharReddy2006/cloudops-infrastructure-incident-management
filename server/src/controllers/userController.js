import User from '../models/User.js';

export async function listTeamMembers(req, res, next) {
  try {
    const users = await User.find({}, 'name email role').sort({ name: 1 }).limit(200);
    res.json(users);
  } catch (error) { next(error); }
}

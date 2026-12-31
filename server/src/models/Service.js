import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  environment: { type: String, enum: ['Production', 'Staging', 'Development'], default: 'Production' },
  endpoint: { type: String, trim: true, default: '' },
  status: { type: String, enum: ['Operational', 'Degraded', 'Down'], default: 'Operational' },
  cpu: { type: Number, min: 0, max: 100, default: 20 },
  memory: { type: Number, min: 0, max: 100, default: 35 },
  uptime: { type: Number, min: 0, max: 100, default: 99.9 },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

export default mongoose.model('Service', serviceSchema);

import mongoose from 'mongoose';

const alertSchema = new mongoose.Schema({
  service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  type: { type: String, enum: ['Service down', 'High CPU', 'High memory', 'Degraded service'], required: true },
  message: { type: String, required: true, trim: true, maxlength: 500 },
  severity: { type: String, enum: ['Warning', 'Critical'], default: 'Warning' },
  acknowledged: { type: Boolean, default: false },
  acknowledgedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  acknowledgedAt: { type: Date, default: null }
}, { timestamps: true });

alertSchema.index({ service: 1, type: 1, acknowledged: 1 });
export default mongoose.model('Alert', alertSchema);

import mongoose from 'mongoose';

const deploymentSchema = new mongoose.Schema({
  service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  version: { type: String, required: true, trim: true, maxlength: 40 },
  environment: { type: String, enum: ['Production', 'Staging', 'Development'], default: 'Staging' },
  status: { type: String, enum: ['Successful', 'Failed', 'In progress'], default: 'Successful' },
  notes: { type: String, maxlength: 1000, default: '' },
  deployedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

export default mongoose.model('Deployment', deploymentSchema);

import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAuditLog extends Document {
  action: string;
  category: 'AUTH' | 'WORKER' | 'JOB' | 'APPLICATION' | 'EMPLOYER_REQUEST' | 'SETTINGS';
  actorId: string;
  actorName: string;
  actorEmail: string;
  actorRole: string;
  targetType: string;
  targetId: string;
  details: string;
  ipAddress: string;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    action: { type: String, required: true, index: true },
    category: {
      type: String,
      enum: ['AUTH', 'WORKER', 'JOB', 'APPLICATION', 'EMPLOYER_REQUEST', 'SETTINGS'],
      default: 'WORKER',
      index: true,
    },
    actorId: { type: String, required: true },
    actorName: { type: String, required: true },
    actorEmail: { type: String, required: true },
    actorRole: { type: String, required: true },
    targetType: { type: String, default: '' },
    targetId: { type: String, default: '' },
    details: { type: String, required: true },
    ipAddress: { type: String, default: '127.0.0.1' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const AuditLog: Model<IAuditLog> =
  mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);
export default AuditLog;

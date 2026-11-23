import mongoose, { Schema, Document, Model } from 'mongoose';

export type EmployerRequestStatus = 'Pending' | 'Contacted' | 'In Negotiation' | 'Fulfilled' | 'Archived';

export interface IEmployerRequest extends Document {
  requestId: string;
  companyName: string;
  country: string;
  contactPerson: string;
  email: string;
  whatsappNumber: string;
  workerId: string;
  workerName: string;
  workerCategory: string;
  requiredCount: number;
  offeredSalary?: string;
  notes: string;
  status: EmployerRequestStatus;
  createdAt: Date;
  updatedAt: Date;
}

const EmployerRequestSchema = new Schema<IEmployerRequest>(
  {
    requestId: { type: String, required: true, unique: true, index: true },
    companyName: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true, index: true },
    contactPerson: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    whatsappNumber: { type: String, required: true, trim: true },
    workerId: { type: String, required: true, index: true },
    workerName: { type: String, required: true },
    workerCategory: { type: String, default: '' },
    requiredCount: { type: Number, default: 1, min: 1 },
    offeredSalary: { type: String, default: '' },
    notes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Contacted', 'In Negotiation', 'Fulfilled', 'Archived'],
      default: 'Pending',
      index: true,
    },
  },
  { timestamps: true }
);

export const EmployerRequest: Model<IEmployerRequest> =
  mongoose.models.EmployerRequest ||
  mongoose.model<IEmployerRequest>('EmployerRequest', EmployerRequestSchema);
export default EmployerRequest;

import mongoose, { Schema, Document, Model } from 'mongoose';

export type JobStatus = 'Active' | 'Pending Approval' | 'Closed';

export interface IJob extends Document {
  jobId: string;
  title: string;
  country: string;
  city: string;
  category: string;
  headcount: number;
  salaryRange: string;
  salaryMin: number;
  salaryMax: number;
  currency: string;
  contractDuration: string;
  description: string;
  requirements: string[];
  benefits: string[];
  employerCompany: string;
  employerContactPerson?: string;
  employerEmail?: string;
  employerWhatsapp?: string;
  status: JobStatus;
  featured: boolean;
  urgent: boolean;
  submittedByEmployer: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const JobSchema = new Schema<IJob>(
  {
    jobId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true, index: true },
    country: { type: String, required: true, trim: true, index: true },
    city: { type: String, default: '' },
    category: { type: String, required: true, trim: true, index: true },
    headcount: { type: Number, required: true, min: 1, default: 10 },
    salaryRange: { type: String, required: true },
    salaryMin: { type: Number, default: 500 },
    salaryMax: { type: Number, default: 1200 },
    currency: { type: String, default: 'USD' },
    contractDuration: { type: String, default: '2 Years (Renewable)' },
    description: { type: String, required: true },
    requirements: { type: [String], default: [] },
    benefits: {
      type: [String],
      default: ['Free Accommodation', 'Medical Insurance', 'Return Air Ticket', 'Food Allowance'],
    },
    employerCompany: { type: String, required: true },
    employerContactPerson: { type: String, default: '' },
    employerEmail: { type: String, default: '' },
    employerWhatsapp: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Active', 'Pending Approval', 'Closed'],
      default: 'Active',
      index: true,
    },
    featured: { type: Boolean, default: false, index: true },
    urgent: { type: Boolean, default: false },
    submittedByEmployer: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Job: Model<IJob> =
  mongoose.models.Job || mongoose.model<IJob>('Job', JobSchema);
export default Job;

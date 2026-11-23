import mongoose, { Schema, Document, Model } from 'mongoose';

export type ApplicationStatus = 'New' | 'Reviewed' | 'Shortlisted' | 'Converted' | 'Rejected';

export interface IApplication extends Document {
  applicationId: string;
  fullName: string;
  age: number;
  whatsappNumber: string;
  email: string;
  jobCategory: string;
  jobId?: string;
  jobTitle?: string;
  skills: string[];
  experienceYears: number;
  preferredCountry: string;
  passportStatus: 'Valid Passport' | 'In Process' | 'Not Available';
  medicalStatus: 'GAMCA / Fit' | 'Pending' | 'Not Taken';
  cvUrl: string;
  photoUrl: string;
  coverNote?: string;
  status: ApplicationStatus;
  convertedWorkerId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ApplicationSchema = new Schema<IApplication>(
  {
    applicationId: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 18, max: 65 },
    whatsappNumber: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    jobCategory: { type: String, required: true, trim: true, index: true },
    jobId: { type: String, default: '' },
    jobTitle: { type: String, default: '' },
    skills: { type: [String], default: [] },
    experienceYears: { type: Number, required: true, min: 0 },
    preferredCountry: { type: String, required: true },
    passportStatus: {
      type: String,
      enum: ['Valid Passport', 'In Process', 'Not Available'],
      default: 'Valid Passport',
    },
    medicalStatus: {
      type: String,
      enum: ['GAMCA / Fit', 'Pending', 'Not Taken'],
      default: 'Pending',
    },
    cvUrl: { type: String, default: '' },
    photoUrl: { type: String, default: '' },
    coverNote: { type: String, default: '' },
    status: {
      type: String,
      enum: ['New', 'Reviewed', 'Shortlisted', 'Converted', 'Rejected'],
      default: 'New',
      index: true,
    },
    convertedWorkerId: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Application: Model<IApplication> =
  mongoose.models.Application || mongoose.model<IApplication>('Application', ApplicationSchema);
export default Application;

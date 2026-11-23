import mongoose, { Schema, Document, Model } from 'mongoose';
import type { TrackingTimelineItem } from '@/lib/trackingTimeline';

export type AvailabilityStatus = 'Available' | 'Requested' | 'Selected' | 'Deployed';
export type VisaStatus = 'Not Started' | 'In Progress' | 'Approved' | 'Rejected';

export interface ISkillItem {
  name: string;
  score: number;
}

export interface ISkillMatrix {
  technicalExpertise: number;
  englishCommunication: number;
  workReadiness: number;
  safetyCompliance: number;
}

export interface IWorker extends Document {
  workerId: string;
  name: string;
  email?: string;
  jobCategory: string;
  roleTitle: string;
  skills: ISkillItem[];
  skillMatrix: ISkillMatrix;
  overallRating: number;
  experienceYears: number;
  countryPreference: string[];
  age: number;
  photoUrl: string;
  cvUrl: string;
  summary: string;
  certifications: string[];
  languages: string[];
  visibleOnWebsite: boolean;
  availabilityStatus: AvailabilityStatus;
  applicationDate: Date;
  visaStatus: VisaStatus;
  documentsReceived: boolean;
  receivedDocuments: string[];
  missingDocuments: string[];
  whatsappNumber: string;
  notes: string;
  trackingTimeline: TrackingTimelineItem[];
  assignedOfficer: {
    name: string;
    whatsapp: string;
    email: string;
  };
  clientCode?: string;
  clientAccessSuspended?: boolean;
  showInSuccessStories: boolean;
  deployedCountry?: string;
  deployedCompany?: string;
  deploymentDate?: Date;
  testimonial?: string;
  salarySecured?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SkillItemSchema = new Schema<ISkillItem>(
  {
    name: { type: String, required: true, trim: true },
    score: { type: Number, required: true, min: 0, max: 100, default: 85 },
  },
  { _id: false }
);

const SkillMatrixSchema = new Schema<ISkillMatrix>(
  {
    technicalExpertise: { type: Number, min: 0, max: 100, default: 90 },
    englishCommunication: { type: Number, min: 0, max: 100, default: 85 },
    workReadiness: { type: Number, min: 0, max: 100, default: 95 },
    safetyCompliance: { type: Number, min: 0, max: 100, default: 92 },
  },
  { _id: false }
);

const TrackingTimelineItemSchema = new Schema(
  {
    stage: { type: String, required: true },
    status: { type: String, enum: ['Completed', 'In Progress', 'Pending'], default: 'Pending' },
    updatedAt: { type: Date, default: Date.now },
    publicNote: { type: String, default: '' },
    updatedBy: { type: String, default: 'Apex Officer' },
  },
  { _id: false }
);

const WorkerSchema = new Schema<IWorker>(
  {
    workerId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true, index: true },
    email: { type: String, trim: true, lowercase: true, default: '' },
    jobCategory: { type: String, required: true, trim: true, index: true },
    roleTitle: { type: String, required: true, trim: true },
    skills: { type: [SkillItemSchema], default: [] },
    skillMatrix: {
      type: SkillMatrixSchema,
      default: () => ({
        technicalExpertise: 90,
        englishCommunication: 85,
        workReadiness: 95,
        safetyCompliance: 92,
      }),
    },
    overallRating: { type: Number, required: true, min: 1, max: 5, default: 4.8, index: true },
    experienceYears: { type: Number, required: true, min: 0, default: 3, index: true },
    countryPreference: { type: [String], default: ['UAE', 'Qatar', 'Romania'] },
    age: { type: Number, required: true, min: 18, max: 65 },
    photoUrl: { type: String, default: '' },
    cvUrl: { type: String, default: '' },
    summary: { type: String, default: '' },
    certifications: { type: [String], default: [] },
    languages: { type: [String], default: ['English', 'Sinhala'] },
    visibleOnWebsite: { type: Boolean, default: true, index: true },
    availabilityStatus: {
      type: String,
      enum: ['Available', 'Requested', 'Selected', 'Deployed'],
      default: 'Available',
      index: true,
    },
    applicationDate: { type: Date, default: Date.now },
    visaStatus: {
      type: String,
      enum: ['Not Started', 'In Progress', 'Approved', 'Rejected'],
      default: 'Not Started',
      index: true,
    },
    documentsReceived: { type: Boolean, default: true },
    receivedDocuments: {
      type: [String],
      default: ['Valid Sri Lankan Passport', 'National Identity Card', 'Trade Certificates'],
    },
    missingDocuments: { type: [String], default: [] },
    whatsappNumber: { type: String, required: true, trim: true },
    notes: { type: String, default: '' },
    trackingTimeline: { type: [TrackingTimelineItemSchema], default: [] },
    assignedOfficer: {
      type: {
        name: { type: String, default: 'Nadeesha Perera' },
        whatsapp: { type: String, default: '+94 76 943 3869' },
        email: { type: String, default: 'careers@apexworldagencies.com' },
      },
      default: () => ({
        name: 'Nadeesha Perera',
        whatsapp: '+94 76 943 3869',
        email: 'careers@apexworldagencies.com',
      }),
    },
    clientCode: { type: String, default: '' },
    clientAccessSuspended: { type: Boolean, default: false },
    showInSuccessStories: { type: Boolean, default: false, index: true },
    deployedCountry: { type: String, default: '' },
    deployedCompany: { type: String, default: '' },
    deploymentDate: { type: Date },
    testimonial: { type: String, default: '' },
    salarySecured: { type: String, default: '' },
  },
  { timestamps: true }
);

WorkerSchema.index({ visibleOnWebsite: 1, availabilityStatus: 1, jobCategory: 1 });

export const Worker: Model<IWorker> =
  mongoose.models.Worker || mongoose.model<IWorker>('Worker', WorkerSchema);
export default Worker;

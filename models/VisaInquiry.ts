import mongoose, { Schema, Document, Model } from 'mongoose';
import type { TrackingTimelineItem } from '@/lib/trackingTimeline';

export type VisaInquiryStatus =
  | 'Not Started'
  | 'In Progress'
  | 'Submitted to Embassy'
  | 'Approved'
  | 'Rejected';

export interface IVisaInquiry extends Document {
  inquiryId: string;
  fullName: string;
  email: string;
  whatsappNumber: string;
  passportNumber: string;
  targetCountry: string;
  visaCategory: string;
  visaStatus: VisaInquiryStatus;
  documentsReceived: boolean;
  receivedDocuments: string[];
  missingDocuments: string[];
  staffNotes: string; // INTERNAL ONLY — NEVER EXPOSED ON /portal
  trackingTimeline: TrackingTimelineItem[];
  assignedOfficer: {
    name: string;
    whatsapp: string;
    email: string;
  };
  clientCode?: string;
  clientAccessSuspended?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TrackingTimelineItemSchema = new Schema(
  {
    stage: { type: String, required: true },
    status: { type: String, enum: ['Completed', 'In Progress', 'Pending'], default: 'Pending' },
    updatedAt: { type: Date, default: Date.now },
    publicNote: { type: String, default: '' },
    updatedBy: { type: String, default: 'Apex Visa Officer' },
  },
  { _id: false }
);

const VisaInquirySchema = new Schema<IVisaInquiry>(
  {
    inquiryId: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    whatsappNumber: { type: String, required: true, trim: true },
    passportNumber: { type: String, default: '', trim: true },
    targetCountry: { type: String, required: true, trim: true },
    visaCategory: { type: String, required: true, trim: true },
    visaStatus: {
      type: String,
      enum: ['Not Started', 'In Progress', 'Submitted to Embassy', 'Approved', 'Rejected'],
      default: 'In Progress',
      index: true,
    },
    documentsReceived: { type: Boolean, default: false },
    receivedDocuments: { type: [String], default: [] },
    missingDocuments: { type: [String], default: [] },
    staffNotes: { type: String, default: '' },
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
  },
  { timestamps: true }
);

export const VisaInquiry: Model<IVisaInquiry> =
  mongoose.models.VisaInquiry ||
  mongoose.model<IVisaInquiry>('VisaInquiry', VisaInquirySchema);
export default VisaInquiry;

import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISiteSettings extends Document {
  companyName: string;
  brandShortName: string;
  tagline: string;
  slbfeLicenseNumber: string;
  whatsappNumber: string;
  officePhone: string;
  officeEmail: string;
  officeAddress: string;
  workingHours: string;
  socialLinks: {
    facebook: string;
    linkedin: string;
    instagram: string;
    youtube: string;
  };
  trustMetrics: {
    totalDeployedWorkers: number;
    partnerCountries: number;
    approvalRatePercent: number;
    yearsOfExcellence: number;
  };
  updatedBy?: string;
  updatedAt: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    companyName: {
      type: String,
      default: 'Apex World Foreign Employment Agencies (Pvt) Ltd',
    },
    brandShortName: {
      type: String,
      default: 'APEX AGENCIES',
    },
    tagline: {
      type: String,
      default: 'Connecting Talent with Global Opportunities',
    },
    slbfeLicenseNumber: {
      type: String,
      default: 'SLBFE Lic. #3831 • Govt. Approved Recruitment Agency',
    },
    whatsappNumber: {
      type: String,
      default: process.env.DEFAULT_WHATSAPP_NUMBER || '+94 76 943 3869',
    },
    officePhone: {
      type: String,
      default: '+94 76 943 3869',
    },
    officeEmail: {
      type: String,
      default: process.env.DEFAULT_OFFICE_EMAIL || 'careers@apexworldagencies.com',
    },
    officeAddress: {
      type: String,
      default: 'Level 4, World Trade Tower / Main Corporate Avenue, Colombo, Sri Lanka',
    },
    workingHours: {
      type: String,
      default: 'Mon – Sat: 8:30 AM – 5:30 PM (IST / GMT+5:30)',
    },
    socialLinks: {
      facebook: { type: String, default: 'https://facebook.com/apexworldagencies' },
      linkedin: { type: String, default: 'https://linkedin.com/company/apexworldagencies' },
      instagram: { type: String, default: 'https://instagram.com/apexworldagencies' },
      youtube: { type: String, default: 'https://youtube.com/@apexworldagencies' },
    },
    trustMetrics: {
      totalDeployedWorkers: { type: Number, default: 4850 },
      partnerCountries: { type: Number, default: 18 },
      approvalRatePercent: { type: Number, default: 99.4 },
      yearsOfExcellence: { type: Number, default: 14 },
    },
    updatedBy: { type: String, default: 'System' },
  },
  { timestamps: true }
);

export const SiteSettings: Model<ISiteSettings> =
  mongoose.models.SiteSettings ||
  mongoose.model<ISiteSettings>('SiteSettings', SiteSettingsSchema);
export default SiteSettings;

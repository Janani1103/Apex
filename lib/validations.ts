import { z } from 'zod';
import { validateSriLankanPhone, validateContactPhone } from './phoneValidation';

const sriLankanPhoneSchema = z
  .string()
  .trim()
  .superRefine((val, ctx) => {
    const res = validateSriLankanPhone(val);
    if (!res.valid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: res.message,
      });
    }
  });

const contactPhoneSchema = z
  .string()
  .trim()
  .superRefine((val, ctx) => {
    const res = validateContactPhone(val);
    if (!res.valid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: res.message,
      });
    }
  });

export const LoginSchema = z.object({
  email: z.string().email('Valid email address is required').max(120),
  password: z.string().min(6, 'Password must be at least 6 characters').max(120),
});

export const PublicApplicationSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name (as in passport) is required').max(120),
  age: z.coerce.number().int().min(18, 'Minimum applicant age is 18').max(62, 'Maximum applicant age is 62'),
  whatsappNumber: sriLankanPhoneSchema,
  email: z.string().trim().email('Valid email address is required').max(120),
  jobCategory: z.string().trim().min(2, 'Job category / sector is required').max(80),
  jobId: z.string().max(40).optional().default(''),
  jobTitle: z.string().max(150).optional().default(''),
  skills: z
    .union([z.array(z.string()), z.string()])
    .transform((val) => {
      if (Array.isArray(val)) return val.map((s) => s.trim()).filter(Boolean);
      return val
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    })
    .refine((arr) => arr.length >= 1, {
      message: 'Please enter at least one key trade skill (comma separated).',
    }),
  experienceYears: z.coerce.number().min(0, 'Experience cannot be negative').max(45),
  preferredCountry: z.string().trim().min(2, 'Preferred destination country is required').max(80),
  passportStatus: z
    .enum(['Valid Passport', 'In Process', 'Not Available'])
    .default('Valid Passport'),
  medicalStatus: z.enum(['GAMCA / Fit', 'Pending', 'Not Taken']).default('Pending'),
  cvUrl: z.string().max(500).optional().default(''),
  photoUrl: z.string().max(500).optional().default(''),
  coverNote: z.string().max(1000).optional().default(''),
  _honeypot: z.string().optional().default(''),
});

export const EmployerWorkerRequestSchema = z.object({
  companyName: z.string().trim().min(2, 'Company name is required').max(150),
  country: z.string().trim().min(2, 'Destination country is required').max(80),
  contactPerson: z.string().trim().min(2, 'Contact person name is required').max(120),
  email: z.string().trim().email('Valid corporate email is required').max(120),
  whatsappNumber: contactPhoneSchema,
  workerId: z.string().min(2, 'Worker ID is required').max(40),
  workerName: z.string().min(2).max(120),
  workerCategory: z.string().max(100).optional().default(''),
  requiredCount: z.coerce.number().int().min(1, 'Required count must be at least 1').max(500).default(1),
  offeredSalary: z.string().max(100).optional().default(''),
  notes: z.string().max(1500).optional().default(''),
  _honeypot: z.string().optional().default(''),
});

export const EmployerPostJobSchema = z.object({
  title: z.string().trim().min(3, 'Job title is required (at least 3 characters)').max(150),
  country: z.string().trim().min(2, 'Destination country is required').max(80),
  city: z.string().max(80).optional().default(''),
  category: z.string().trim().min(2, 'Category is required').max(80),
  headcount: z.coerce.number().int().min(1, 'Headcount must be at least 1').max(2000),
  salaryRange: z.string().trim().min(2, 'Salary package is required').max(100),
  currency: z.string().max(10).optional().default('USD'),
  contractDuration: z.string().max(80).optional().default('2 Years (Renewable)'),
  description: z.string().trim().min(10, 'Job description must be at least 10 characters').max(3000),
  requirements: z.union([z.array(z.string()), z.string()]).transform((val) => {
    if (Array.isArray(val)) return val.filter(Boolean);
    return val
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
  }),
  benefits: z.union([z.array(z.string()), z.string()]).transform((val) => {
    if (Array.isArray(val)) return val.filter(Boolean);
    return val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }),
  employerCompany: z.string().trim().min(2, 'Company name is required').max(150),
  employerContactPerson: z.string().trim().min(2, 'Contact person is required').max(120),
  employerEmail: z.string().trim().email('Valid corporate email is required').max(120),
  employerWhatsapp: contactPhoneSchema,
  _honeypot: z.string().optional().default(''),
});

export const WorkerUpsertSchema = z.object({
  workerId: z.string().optional(),
  name: z.string().min(2).max(120),
  jobCategory: z.string().min(2).max(80),
  roleTitle: z.string().min(2).max(120),
  skills: z
    .array(
      z.object({
        name: z.string().min(1).max(80),
        score: z.coerce.number().min(0).max(100),
      })
    )
    .default([]),
  skillMatrix: z
    .object({
      technicalExpertise: z.coerce.number().min(0).max(100).default(90),
      englishCommunication: z.coerce.number().min(0).max(100).default(85),
      workReadiness: z.coerce.number().min(0).max(100).default(95),
      safetyCompliance: z.coerce.number().min(0).max(100).default(92),
    })
    .optional(),
  overallRating: z.coerce.number().min(1).max(5).default(4.8),
  experienceYears: z.coerce.number().min(0).max(50).default(3),
  countryPreference: z.array(z.string()).default(['UAE', 'Qatar']),
  age: z.coerce.number().int().min(18).max(65),
  photoUrl: z.string().optional().default(''),
  cvUrl: z.string().optional().default(''),
  summary: z.string().optional().default(''),
  certifications: z.array(z.string()).optional().default([]),
  languages: z.array(z.string()).optional().default(['English', 'Sinhala']),
  visibleOnWebsite: z.boolean().default(true),
  availabilityStatus: z
    .enum(['Available', 'Requested', 'Selected', 'Deployed'])
    .default('Available'),
  visaStatus: z
    .enum(['Not Started', 'In Progress', 'Approved', 'Rejected'])
    .default('Not Started'),
  documentsReceived: z.boolean().default(true),
  missingDocuments: z.array(z.string()).default([]),
  whatsappNumber: sriLankanPhoneSchema,
  notes: z.string().optional().default(''),
  showInSuccessStories: z.boolean().optional().default(false),
  deployedCountry: z.string().optional().default(''),
  deployedCompany: z.string().optional().default(''),
  deploymentDate: z.string().optional(),
  testimonial: z.string().optional().default(''),
  salarySecured: z.string().optional().default(''),
});

export const SiteSettingsUpdateSchema = z.object({
  companyName: z.string().min(3).max(150),
  brandShortName: z.string().min(2).max(60),
  tagline: z.string().min(3).max(200),
  slbfeLicenseNumber: z.string().min(3).max(100),
  whatsappNumber: contactPhoneSchema,
  officePhone: contactPhoneSchema,
  officeEmail: z.string().email().max(120),
  officeAddress: z.string().min(5).max(250),
  workingHours: z.string().max(120),
  socialLinks: z
    .object({
      facebook: z.string().optional().default(''),
      linkedin: z.string().optional().default(''),
      instagram: z.string().optional().default(''),
      youtube: z.string().optional().default(''),
    })
    .optional(),
  trustMetrics: z
    .object({
      totalDeployedWorkers: z.coerce.number().min(0),
      partnerCountries: z.coerce.number().min(1),
      approvalRatePercent: z.coerce.number().min(0).max(100),
      yearsOfExcellence: z.coerce.number().min(1),
    })
    .optional(),
});

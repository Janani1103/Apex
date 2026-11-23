import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import {
  INITIAL_SITE_SETTINGS,
  INITIAL_USERS,
  INITIAL_WORKERS,
  INITIAL_JOBS,
  INITIAL_APPLICATIONS,
  INITIAL_EMPLOYER_REQUESTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_VISA_INQUIRIES,
} from './seedData';
import User from '@/models/User';
import Worker from '@/models/Worker';
import Job from '@/models/Job';
import Application from '@/models/Application';
import EmployerRequest from '@/models/EmployerRequest';
import SiteSettings from '@/models/SiteSettings';
import AuditLog from '@/models/AuditLog';
import VisaInquiry from '@/models/VisaInquiry';

const MONGODB_URI = process.env.MONGODB_URI || '';
const LOCAL_DB_PATH = path.join(process.cwd(), 'data', 'apex-db.json');

export interface LocalDBStore {
  settings: Record<string, any>;
  users: Array<Record<string, any>>;
  workers: Array<Record<string, any>>;
  jobs: Array<Record<string, any>>;
  applications: Array<Record<string, any>>;
  employerRequests: Array<Record<string, any>>;
  auditLogs: Array<Record<string, any>>;
  visaInquiries: Array<Record<string, any>>;
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  seeded: boolean;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
  // eslint-disable-next-line no-var
  var localDbMemoryCache: LocalDBStore | undefined;
}

const cached: MongooseCache = global.mongooseCache || {
  conn: null,
  promise: null,
  seeded: false,
};
global.mongooseCache = cached;

export function isMongoConfigured(): boolean {
  return Boolean(MONGODB_URI && MONGODB_URI.startsWith('mongodb'));
}

export async function connectToDatabase(): Promise<{ mode: 'mongodb' | 'local' }> {
  if (!isMongoConfigured()) {
    ensureLocalStore();
    return { mode: 'local' };
  }

  if (cached.conn) {
    return { mode: 'mongodb' };
  }

  try {
    if (!cached.promise) {
      cached.promise = mongoose.connect(MONGODB_URI, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        bufferCommands: false,
      });
    }
    cached.conn = await cached.promise;

    if (!cached.seeded) {
      await ensureMongoSeeded();
      cached.seeded = true;
    }

    return { mode: 'mongodb' };
  } catch (err) {
    console.warn('MongoDB Atlas connection unavailable, falling back to local persistence store:', err);
    cached.promise = null;
    cached.conn = null;
    ensureLocalStore();
    return { mode: 'local' };
  }
}

async function ensureMongoSeeded() {
  const settingsCount = await SiteSettings.countDocuments();
  if (settingsCount === 0) {
    const { _id, ...settingsData } = INITIAL_SITE_SETTINGS;
    await SiteSettings.create(settingsData);
  }
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    for (const u of INITIAL_USERS) {
      const { _id, ...uData } = u;
      await User.create(uData);
    }
  }
  const workerCount = await Worker.countDocuments();
  if (workerCount === 0) {
    for (const w of INITIAL_WORKERS) {
      const { _id, ...wData } = w;
      await Worker.create(wData);
    }
  }
  const jobCount = await Job.countDocuments();
  if (jobCount === 0) {
    for (const j of INITIAL_JOBS) {
      const { _id, ...jData } = j;
      await Job.create(jData);
    }
  }
  const appCount = await Application.countDocuments();
  if (appCount === 0) {
    for (const a of INITIAL_APPLICATIONS) {
      const { _id, ...aData } = a;
      await Application.create(aData);
    }
  }
  const reqCount = await EmployerRequest.countDocuments();
  if (reqCount === 0) {
    for (const r of INITIAL_EMPLOYER_REQUESTS) {
      const { _id, ...rData } = r;
      await EmployerRequest.create(rData);
    }
  }
  const auditCount = await AuditLog.countDocuments();
  if (auditCount === 0) {
    for (const l of INITIAL_AUDIT_LOGS) {
      const { _id, ...lData } = l;
      await AuditLog.create(lData);
    }
  }
  const visaCount = await VisaInquiry.countDocuments();
  if (visaCount === 0) {
    for (const v of INITIAL_VISA_INQUIRIES) {
      const { _id, ...vData } = v;
      await VisaInquiry.create(vData);
    }
  }
}

export function ensureLocalStore(): LocalDBStore {
  if (global.localDbMemoryCache) {
    return global.localDbMemoryCache;
  }

  try {
    const dir = path.dirname(LOCAL_DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (fs.existsSync(LOCAL_DB_PATH)) {
      const raw = fs.readFileSync(LOCAL_DB_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as LocalDBStore;
      // Backfill Portal 4 collections if upgrading an existing local JSON store
      let migrated = false;
      if (!Array.isArray(parsed.visaInquiries)) {
        parsed.visaInquiries = structuredClone(INITIAL_VISA_INQUIRIES);
        migrated = true;
      }
      if (!parsed.users.some((u) => u.role === 'CLIENT')) {
        const demoClients = INITIAL_USERS.filter((u) => u.role === 'CLIENT');
        parsed.users.push(...structuredClone(demoClients));
        migrated = true;
      }
      global.localDbMemoryCache = parsed;
      if (migrated) persistLocalStore(parsed);
      return parsed;
    }
  } catch (e) {
    console.warn('Could not read local JSON db file, initializing in-memory store:', e);
  }

  const initial: LocalDBStore = {
    settings: structuredClone(INITIAL_SITE_SETTINGS),
    users: structuredClone(INITIAL_USERS),
    workers: structuredClone(INITIAL_WORKERS),
    jobs: structuredClone(INITIAL_JOBS),
    applications: structuredClone(INITIAL_APPLICATIONS),
    employerRequests: structuredClone(INITIAL_EMPLOYER_REQUESTS),
    auditLogs: structuredClone(INITIAL_AUDIT_LOGS),
    visaInquiries: structuredClone(INITIAL_VISA_INQUIRIES),
  };

  global.localDbMemoryCache = initial;
  persistLocalStore(initial);
  return initial;
}

export function persistLocalStore(store: LocalDBStore) {
  global.localDbMemoryCache = store;
  const dir = path.dirname(LOCAL_DB_PATH);
  fs.promises
    .mkdir(dir, { recursive: true })
    .then(() =>
      fs.promises.writeFile(LOCAL_DB_PATH, JSON.stringify(store, null, 2), 'utf-8')
    )
    .catch(() => {
      // Read-only filesystem in serverless production: memory cache remains active
    });
}

/**
 * Strict Public Projection helper for Workers:
 * NEVER expose whatsappNumber, missingDocuments, visaStatus, documentsReceived, or internal notes.
 */
export const PUBLIC_WORKER_PROJECTION =
  'workerId name jobCategory roleTitle skills skillMatrix overallRating experienceYears countryPreference age photoUrl cvUrl summary certifications languages visibleOnWebsite availabilityStatus showInSuccessStories deployedCountry deployedCompany deploymentDate testimonial salarySecured createdAt';

export function sanitizeWorkerForPublic(worker: Record<string, any>) {
  // Mask last name initial for privacy option while keeping first name clear
  const nameParts = String(worker.name || 'Candidate').trim().split(' ');
  const publicDisplayName =
    nameParts.length > 1
      ? `${nameParts[0]} ${nameParts[nameParts.length - 1].charAt(0)}.`
      : nameParts[0];

  return {
    _id: String(worker._id || worker.workerId),
    workerId: worker.workerId,
    name: worker.name,
    publicDisplayName,
    jobCategory: worker.jobCategory,
    roleTitle: worker.roleTitle,
    skills: worker.skills || [],
    skillMatrix: worker.skillMatrix || {
      technicalExpertise: 90,
      englishCommunication: 85,
      workReadiness: 95,
      safetyCompliance: 92,
    },
    overallRating: Number(worker.overallRating || 4.8),
    experienceYears: Number(worker.experienceYears || 3),
    countryPreference: worker.countryPreference || [],
    age: worker.age,
    photoUrl: worker.photoUrl,
    summary: worker.summary || '',
    certifications: worker.certifications || [],
    languages: worker.languages || ['English', 'Sinhala'],
    availabilityStatus: worker.availabilityStatus,
    showInSuccessStories: Boolean(worker.showInSuccessStories),
    deployedCountry: worker.deployedCountry || '',
    deployedCompany: worker.deployedCompany || '',
    deploymentDate: worker.deploymentDate || null,
    testimonial: worker.testimonial || '',
    salarySecured: worker.salarySecured || '',
  };
}

/**
 * Strict Public Projection helper for Jobs:
 * Strips private employer contact person, email, and whatsapp.
 */
export const PUBLIC_JOB_PROJECTION =
  'jobId title country city category headcount salaryRange salaryMin salaryMax currency contractDuration description requirements benefits employerCompany status featured urgent createdAt';

export function sanitizeJobForPublic(job: Record<string, any>) {
  return {
    _id: String(job._id || job.jobId),
    jobId: job.jobId,
    title: job.title,
    country: job.country,
    city: job.city || '',
    category: job.category,
    headcount: job.headcount,
    salaryRange: job.salaryRange,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    currency: job.currency || 'USD',
    contractDuration: job.contractDuration || '2 Years',
    description: job.description,
    requirements: job.requirements || [],
    benefits: job.benefits || [],
    employerCompany: job.employerCompany,
    status: job.status,
    featured: Boolean(job.featured),
    urgent: Boolean(job.urgent),
    createdAt: job.createdAt,
  };
}

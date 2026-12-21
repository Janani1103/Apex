import {
  connectToDatabase,
  ensureLocalStore,
  persistLocalStore,
  PUBLIC_WORKER_PROJECTION,
  PUBLIC_JOB_PROJECTION,
  sanitizeWorkerForPublic,
  sanitizeJobForPublic,
} from './mongodb';
import User from '@/models/User';
import Worker from '@/models/Worker';
import Job from '@/models/Job';
import Application from '@/models/Application';
import EmployerRequest from '@/models/EmployerRequest';
import SiteSettings from '@/models/SiteSettings';
import AuditLog from '@/models/AuditLog';
import VisaInquiry from '@/models/VisaInquiry';
import {
  hashPassword,
  invalidateUserTokenCache,
  type AdminTokenPayload,
  type ClientTokenPayload,
} from './auth';
import { createDefaultTrackingTimeline, type TrackingTimelineItem } from './trackingTimeline';
import {
  encryptField,
  decryptField,
  encryptSensitiveRecordFields,
  decryptSensitiveRecordFields,
} from './encryption';

export async function getSiteSettingsData() {
  const { mode } = await connectToDatabase();
  if (mode === 'mongodb') {
    const doc = await SiteSettings.findOne().lean();
    if (doc) return doc;
  }
  return ensureLocalStore().settings;
}

export async function updateSiteSettingsData(
  updates: Record<string, any>,
  actor: AdminTokenPayload,
  ipAddress: string
) {
  const { mode } = await connectToDatabase();
  let updated: any;
  if (mode === 'mongodb') {
    updated = await SiteSettings.findOneAndUpdate(
      {},
      { $set: { ...updates, updatedBy: actor.name } },
      { new: true, upsert: true }
    ).lean();
  } else {
    const store = ensureLocalStore();
    store.settings = {
      ...store.settings,
      ...updates,
      updatedBy: actor.name,
      updatedAt: new Date().toISOString(),
    };
    persistLocalStore(store);
    updated = store.settings;
  }

  await recordAuditLog({
    action: 'SITE_SETTINGS_UPDATED',
    category: 'SETTINGS',
    actor,
    targetType: 'SiteSettings',
    targetId: 'settings-singleton-01',
    details: `Updated Site Settings (WhatsApp: ${updated.whatsappNumber}, Email: ${updated.officeEmail})`,
    ipAddress,
  });

  return updated;
}

export async function getPublicAvailableWorkers(filters?: {
  category?: string;
  country?: string;
  search?: string;
  minExp?: number;
}) {
  const { mode } = await connectToDatabase();
  let list: any[] = [];

  if (mode === 'mongodb') {
    const query: Record<string, any> = {
      visibleOnWebsite: true,
      availabilityStatus: 'Available',
    };
    if (filters?.category && filters.category !== 'All') {
      query.jobCategory = filters.category;
    }
    if (filters?.country && filters.country !== 'All') {
      query.countryPreference = filters.country;
    }
    if (filters?.minExp && filters.minExp > 0) {
      query.experienceYears = { $gte: filters.minExp };
    }
    const docs = await Worker.find(query)
      .select(PUBLIC_WORKER_PROJECTION)
      .sort({ overallRating: -1, createdAt: -1 })
      .lean();
    list = docs.map(sanitizeWorkerForPublic);
  } else {
    const store = ensureLocalStore();
    list = store.workers
      .filter((w) => w.visibleOnWebsite === true && w.availabilityStatus === 'Available')
      .map(sanitizeWorkerForPublic);
  }

  if (filters?.category && filters.category !== 'All') {
    list = list.filter((w) => w.jobCategory === filters.category);
  }
  if (filters?.country && filters.country !== 'All') {
    list = list.filter((w) =>
      w.countryPreference.some((c: string) =>
        c.toLowerCase().includes(filters.country!.toLowerCase())
      )
    );
  }
  if (filters?.minExp && filters.minExp > 0) {
    list = list.filter((w) => w.experienceYears >= filters.minExp!);
  }
  if (filters?.search && filters.search.trim()) {
    const q = filters.search.toLowerCase();
    list = list.filter(
      (w) =>
        w.name.toLowerCase().includes(q) ||
        w.workerId.toLowerCase().includes(q) ||
        w.roleTitle.toLowerCase().includes(q) ||
        w.jobCategory.toLowerCase().includes(q) ||
        w.skills.some((s: any) => s.name.toLowerCase().includes(q))
    );
  }

  return list;
}

export async function getPublicPlacedCandidates() {
  const { mode } = await connectToDatabase();
  if (mode === 'mongodb') {
    const docs = await Worker.find({
      availabilityStatus: 'Deployed',
      showInSuccessStories: true,
    })
      .select(PUBLIC_WORKER_PROJECTION)
      .sort({ deploymentDate: -1, updatedAt: -1 })
      .lean();
    return docs.map(sanitizeWorkerForPublic);
  }
  const store = ensureLocalStore();
  return store.workers
    .filter((w) => w.availabilityStatus === 'Deployed' && w.showInSuccessStories === true)
    .map(sanitizeWorkerForPublic);
}

export async function getPublicActiveJobs(filters?: {
  country?: string;
  category?: string;
  search?: string;
}) {
  const { mode } = await connectToDatabase();
  let list: any[] = [];

  if (mode === 'mongodb') {
    const docs = await Job.find({ status: 'Active' })
      .select(PUBLIC_JOB_PROJECTION)
      .sort({ featured: -1, createdAt: -1 })
      .lean();
    list = docs.map(sanitizeJobForPublic);
  } else {
    const store = ensureLocalStore();
    list = store.jobs.filter((j) => j.status === 'Active').map(sanitizeJobForPublic);
  }

  if (filters?.country && filters.country !== 'All') {
    list = list.filter((j) => j.country.toLowerCase().includes(filters.country!.toLowerCase()));
  }
  if (filters?.category && filters.category !== 'All') {
    list = list.filter((j) => j.category === filters.category);
  }
  if (filters?.search && filters.search.trim()) {
    const q = filters.search.toLowerCase();
    list = list.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.country.toLowerCase().includes(q) ||
        j.category.toLowerCase().includes(q) ||
        j.description.toLowerCase().includes(q)
    );
  }

  return list;
}

export async function createPublicApplication(data: Record<string, any>) {
  const { mode } = await connectToDatabase();
  const applicationId = `APP-2026-${Math.floor(100 + Math.random() * 900)}`;
  const payload = {
    applicationId,
    fullName: data.fullName,
    age: data.age,
    whatsappNumber: data.whatsappNumber,
    email: data.email,
    jobCategory: data.jobCategory,
    jobId: data.jobId || '',
    jobTitle: data.jobTitle || '',
    skills: data.skills || [],
    experienceYears: data.experienceYears,
    preferredCountry: data.preferredCountry,
    passportStatus: data.passportStatus || 'Valid Passport',
    medicalStatus: data.medicalStatus || 'Pending',
    cvUrl: data.cvUrl || '/uploads/verified-candidate-cv.pdf',
    photoUrl:
      data.photoUrl ||
      '/images/workers/worker-1.jpg',
    coverNote: data.coverNote || '',
    status: 'New' as const,
    convertedWorkerId: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const encryptedPayload = encryptSensitiveRecordFields(payload);

  if (mode === 'mongodb') {
    const doc = await Application.create(encryptedPayload);
    return decryptSensitiveRecordFields(doc.toObject());
  }

  const store = ensureLocalStore();
  const item = { _id: `app-${Date.now()}`, ...encryptedPayload };
  store.applications.unshift(item);
  persistLocalStore(store);
  return decryptSensitiveRecordFields(item);
}

export async function createPublicEmployerRequest(data: Record<string, any>) {
  const { mode } = await connectToDatabase();
  const requestId = `REQ-2026-${Math.floor(100 + Math.random() * 900)}`;
  const payload = {
    requestId,
    companyName: data.companyName,
    country: data.country,
    contactPerson: data.contactPerson,
    email: data.email,
    whatsappNumber: data.whatsappNumber,
    workerId: data.workerId,
    workerName: data.workerName,
    workerCategory: data.workerCategory || '',
    requiredCount: data.requiredCount || 1,
    offeredSalary: data.offeredSalary || '',
    notes: data.notes || '',
    status: 'Pending' as const,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (mode === 'mongodb') {
    const doc = await EmployerRequest.create(payload);
    return doc.toObject();
  }

  const store = ensureLocalStore();
  const item = { _id: `req-${Date.now()}`, ...payload };
  store.employerRequests.unshift(item);
  persistLocalStore(store);
  return item;
}

export async function createEmployerSubmittedJob(data: Record<string, any>) {
  const { mode } = await connectToDatabase();
  const jobId = `JOB-2026-${Math.floor(200 + Math.random() * 799)}`;
  const payload = {
    jobId,
    title: data.title,
    country: data.country,
    city: data.city || '',
    category: data.category,
    headcount: data.headcount,
    salaryRange: data.salaryRange,
    salaryMin: 1000,
    salaryMax: 1600,
    currency: data.currency || 'USD',
    contractDuration: data.contractDuration || '2 Years (Renewable)',
    description: data.description,
    requirements: data.requirements || [],
    benefits: data.benefits || ['Free Accommodation', 'Medical Insurance', 'Air Ticket'],
    employerCompany: data.employerCompany,
    employerContactPerson: data.employerContactPerson,
    employerEmail: data.employerEmail,
    employerWhatsapp: data.employerWhatsapp,
    status: 'Pending Approval' as const,
    featured: false,
    urgent: true,
    submittedByEmployer: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (mode === 'mongodb') {
    const doc = await Job.create(payload);
    return doc.toObject();
  }

  const store = ensureLocalStore();
  const item = { _id: `job-${Date.now()}`, ...payload };
  store.jobs.unshift(item);
  persistLocalStore(store);
  return item;
}

// ADMIN HELPERS

export async function findAdminUserByEmail(email: string) {
  const { mode } = await connectToDatabase();
  if (mode === 'mongodb') {
    const user = await User.findOne({ email: email.toLowerCase() })
      .select('+passwordHash +twoFactorSecret +twoFactorBackupCodes')
      .lean();
    if (user) return user;
  }
  const store = ensureLocalStore();
  return store.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
}

export async function recordAuditLog(params: {
  action: string;
  category: 'AUTH' | 'WORKER' | 'JOB' | 'APPLICATION' | 'EMPLOYER_REQUEST' | 'SETTINGS';
  actor: AdminTokenPayload;
  targetType: string;
  targetId: string;
  details: string;
  ipAddress: string;
}) {
  const { mode } = await connectToDatabase();
  const entry = {
    action: params.action,
    category: params.category,
    actorId: params.actor.userId,
    actorName: params.actor.name,
    actorEmail: params.actor.email,
    actorRole: params.actor.role,
    targetType: params.targetType,
    targetId: params.targetId,
    details: params.details,
    ipAddress: params.ipAddress,
    createdAt: new Date().toISOString(),
  };

  if (mode === 'mongodb') {
    await AuditLog.create(entry);
    return;
  }

  const store = ensureLocalStore();
  store.auditLogs.unshift({ _id: `audit-${Date.now()}`, ...entry });
  persistLocalStore(store);
}

export async function getAdminAllWorkers() {
  const { mode } = await connectToDatabase();
  if (mode === 'mongodb') {
    const docs = await Worker.find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => decryptSensitiveRecordFields(d));
  }
  return ensureLocalStore().workers.map((w) => decryptSensitiveRecordFields(w));
}

export async function createAdminWorker(
  data: Record<string, any>,
  actor: AdminTokenPayload,
  ipAddress: string
) {
  const { mode } = await connectToDatabase();
  const store = ensureLocalStore();
  const nextNumber = store.workers.length + 1;
  const workerId =
    data.workerId && String(data.workerId).trim()
      ? String(data.workerId).trim()
      : `AW-2026-${String(nextNumber).padStart(3, '0')}`;

  const payload = {
    workerId,
    name: data.name,
    jobCategory: data.jobCategory,
    roleTitle: data.roleTitle,
    skills:
      data.skills && data.skills.length > 0
        ? data.skills
        : [
            { name: `${data.jobCategory} Core Operations`, score: 92 },
            { name: 'International HSE Safety', score: 94 },
          ],
    skillMatrix: data.skillMatrix || {
      technicalExpertise: 92,
      englishCommunication: 86,
      workReadiness: 95,
      safetyCompliance: 94,
    },
    overallRating: Number(data.overallRating || 4.8),
    experienceYears: Number(data.experienceYears || 3),
    countryPreference: data.countryPreference || ['UAE', 'Qatar'],
    age: Number(data.age || 28),
    photoUrl:
      data.photoUrl ||
      '/images/workers/worker-1.jpg',
    cvUrl: data.cvUrl || '/uploads/verified-worker-cv.pdf',
    summary:
      data.summary ||
      `Verified ${data.roleTitle} screened and trade-tested by Apex World Foreign Employment Agencies.`,
    certifications: data.certifications || ['SLBFE Verified', 'Trade Tested'],
    languages: data.languages || ['English', 'Sinhala'],
    visibleOnWebsite: Boolean(data.visibleOnWebsite ?? true),
    availabilityStatus: data.availabilityStatus || 'Available',
    applicationDate: new Date().toISOString(),
    visaStatus: data.visaStatus || 'Not Started',
    documentsReceived: Boolean(data.documentsReceived ?? true),
    missingDocuments: data.missingDocuments || [],
    whatsappNumber: data.whatsappNumber,
    notes: data.notes || '',
    showInSuccessStories: Boolean(data.showInSuccessStories ?? false),
    deployedCountry: data.deployedCountry || '',
    deployedCompany: data.deployedCompany || '',
    deploymentDate: data.deploymentDate || new Date().toISOString(),
    testimonial: data.testimonial || '',
    salarySecured: data.salarySecured || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const encryptedPayload = encryptSensitiveRecordFields(payload);

  let created: any;
  if (mode === 'mongodb') {
    const doc = await Worker.create(encryptedPayload);
    created = decryptSensitiveRecordFields(doc.toObject());
  } else {
    const saved = { _id: `worker-${Date.now()}`, ...encryptedPayload };
    store.workers.unshift(saved);
    persistLocalStore(store);
    created = decryptSensitiveRecordFields(saved);
  }

  await recordAuditLog({
    action: 'WORKER_CREATED',
    category: 'WORKER',
    actor,
    targetType: 'Worker',
    targetId: workerId,
    details: `Registered worker ${payload.name} (${workerId}) [${payload.availabilityStatus}, Visible: ${payload.visibleOnWebsite}]`,
    ipAddress,
  });

  return created;
}

export async function updateAdminWorker(
  idOrWorkerId: string,
  updates: Record<string, any>,
  actor: AdminTokenPayload,
  ipAddress: string
) {
  const { mode } = await connectToDatabase();
  const encryptedUpdates = encryptSensitiveRecordFields(updates);
  let updated: any = null;

  if (mode === 'mongodb') {
    const doc = await Worker.findOneAndUpdate(
      { $or: [{ workerId: idOrWorkerId }, { _id: idOrWorkerId }] },
      { $set: encryptedUpdates },
      { new: true }
    ).lean();
    updated = doc ? decryptSensitiveRecordFields(doc) : null;
  } else {
    const store = ensureLocalStore();
    const idx = store.workers.findIndex(
      (w) => w.workerId === idOrWorkerId || w._id === idOrWorkerId
    );
    if (idx !== -1) {
      store.workers[idx] = {
        ...store.workers[idx],
        ...encryptedUpdates,
        updatedAt: new Date().toISOString(),
      };
      persistLocalStore(store);
      updated = decryptSensitiveRecordFields(store.workers[idx]);
    }
  }

  if (updated) {
    await recordAuditLog({
      action: 'WORKER_UPDATED',
      category: 'WORKER',
      actor,
      targetType: 'Worker',
      targetId: updated.workerId,
      details: `Updated worker ${updated.name} (${updated.workerId}) — Status: ${updated.availabilityStatus}, Visible: ${updated.visibleOnWebsite}, Visa: ${updated.visaStatus}`,
      ipAddress,
    });
  }

  return updated;
}

export async function deleteAdminWorker(
  idOrWorkerId: string,
  actor: AdminTokenPayload,
  ipAddress: string
) {
  const { mode } = await connectToDatabase();
  let deleted: any = null;

  if (mode === 'mongodb') {
    deleted = await Worker.findOneAndDelete({
      $or: [{ workerId: idOrWorkerId }, { _id: idOrWorkerId }],
    }).lean();
  } else {
    const store = ensureLocalStore();
    const idx = store.workers.findIndex(
      (w) => w.workerId === idOrWorkerId || w._id === idOrWorkerId
    );
    if (idx !== -1) {
      deleted = store.workers[idx];
      store.workers.splice(idx, 1);
      persistLocalStore(store);
    }
  }

  if (deleted) {
    await recordAuditLog({
      action: 'WORKER_DELETED',
      category: 'WORKER',
      actor,
      targetType: 'Worker',
      targetId: deleted.workerId,
      details: `Deleted worker record ${deleted.name} (${deleted.workerId})`,
      ipAddress,
    });
  }

  return deleted;
}

export async function getAdminAllJobs() {
  const { mode } = await connectToDatabase();
  if (mode === 'mongodb') {
    return Job.find().sort({ createdAt: -1 }).lean();
  }
  return ensureLocalStore().jobs;
}

export async function createAdminJob(
  data: Record<string, any>,
  actor: AdminTokenPayload,
  ipAddress: string
) {
  const { mode } = await connectToDatabase();
  const jobId = `JOB-2026-${Math.floor(100 + Math.random() * 899)}`;
  const payload = {
    jobId,
    title: data.title,
    country: data.country,
    city: data.city || '',
    category: data.category,
    headcount: Number(data.headcount || 10),
    salaryRange: data.salaryRange,
    salaryMin: Number(data.salaryMin || 900),
    salaryMax: Number(data.salaryMax || 1500),
    currency: data.currency || 'USD',
    contractDuration: data.contractDuration || '2 Years',
    description: data.description,
    requirements: Array.isArray(data.requirements)
      ? data.requirements
      : String(data.requirements || '')
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
    benefits: Array.isArray(data.benefits)
      ? data.benefits
      : String(data.benefits || 'Free Accommodation, Medical Insurance, Air Ticket')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
    employerCompany: data.employerCompany || 'International Partner Enterprise',
    employerContactPerson: data.employerContactPerson || '',
    employerEmail: data.employerEmail || '',
    employerWhatsapp: data.employerWhatsapp || '',
    status: (data.status || 'Active') as 'Active' | 'Pending Approval' | 'Closed',
    featured: Boolean(data.featured ?? true),
    urgent: Boolean(data.urgent ?? false),
    submittedByEmployer: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  let created: any;
  if (mode === 'mongodb') {
    const doc = await Job.create(payload);
    created = doc.toObject();
  } else {
    const store = ensureLocalStore();
    created = { _id: `job-${Date.now()}`, ...payload };
    store.jobs.unshift(created);
    persistLocalStore(store);
  }

  await recordAuditLog({
    action: 'JOB_CREATED',
    category: 'JOB',
    actor,
    targetType: 'Job',
    targetId: jobId,
    details: `Published job vacancy ${payload.title} (${payload.country}) [${payload.status}]`,
    ipAddress,
  });

  return created;
}

export async function updateAdminJob(
  idOrJobId: string,
  updates: Record<string, any>,
  actor: AdminTokenPayload,
  ipAddress: string
) {
  const { mode } = await connectToDatabase();
  let updated: any = null;

  if (mode === 'mongodb') {
    updated = await Job.findOneAndUpdate(
      { $or: [{ jobId: idOrJobId }, { _id: idOrJobId }] },
      { $set: updates },
      { new: true }
    ).lean();
  } else {
    const store = ensureLocalStore();
    const idx = store.jobs.findIndex((j) => j.jobId === idOrJobId || j._id === idOrJobId);
    if (idx !== -1) {
      store.jobs[idx] = {
        ...store.jobs[idx],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      persistLocalStore(store);
      updated = store.jobs[idx];
    }
  }

  if (updated) {
    await recordAuditLog({
      action: updates.status === 'Active' ? 'JOB_APPROVED_PUBLISHED' : 'JOB_UPDATED',
      category: 'JOB',
      actor,
      targetType: 'Job',
      targetId: updated.jobId,
      details: `Updated job ${updated.title} (${updated.jobId}) — Status: ${updated.status}`,
      ipAddress,
    });
  }

  return updated;
}

export async function deleteAdminJob(
  idOrJobId: string,
  actor: AdminTokenPayload,
  ipAddress: string
) {
  const { mode } = await connectToDatabase();
  let deleted: any = null;

  if (mode === 'mongodb') {
    deleted = await Job.findOneAndDelete({
      $or: [{ jobId: idOrJobId }, { _id: idOrJobId }],
    }).lean();
  } else {
    const store = ensureLocalStore();
    const idx = store.jobs.findIndex((j) => j.jobId === idOrJobId || j._id === idOrJobId);
    if (idx !== -1) {
      deleted = store.jobs[idx];
      store.jobs.splice(idx, 1);
      persistLocalStore(store);
    }
  }

  if (deleted) {
    await recordAuditLog({
      action: 'JOB_DELETED',
      category: 'JOB',
      actor,
      targetType: 'Job',
      targetId: deleted.jobId,
      details: `Deleted job vacancy ${deleted.title} (${deleted.jobId})`,
      ipAddress,
    });
  }

  return deleted;
}

export async function getAdminApplicationsAndRequests() {
  const { mode } = await connectToDatabase();
  if (mode === 'mongodb') {
    const [applications, employerRequests] = await Promise.all([
      Application.find().sort({ createdAt: -1 }).lean(),
      EmployerRequest.find().sort({ createdAt: -1 }).lean(),
    ]);
    return {
      applications: applications.map((a) => decryptSensitiveRecordFields(a)),
      employerRequests,
    };
  }
  const store = ensureLocalStore();
  return {
    applications: store.applications.map((a) => decryptSensitiveRecordFields(a)),
    employerRequests: store.employerRequests,
  };
}

export async function convertApplicationToWorker(
  applicationId: string,
  actor: AdminTokenPayload,
  ipAddress: string
) {
  const { mode } = await connectToDatabase();
  let appDoc: any = null;

  if (mode === 'mongodb') {
    appDoc = await Application.findOne({
      $or: [{ applicationId }, { _id: applicationId }],
    }).lean();
  } else {
    const store = ensureLocalStore();
    appDoc = store.applications.find(
      (a) => a.applicationId === applicationId || a._id === applicationId
    );
  }

  if (!appDoc) return null;

  const newWorker = await createAdminWorker(
    {
      name: appDoc.fullName,
      age: appDoc.age,
      whatsappNumber: appDoc.whatsappNumber,
      jobCategory: appDoc.jobCategory,
      roleTitle: appDoc.jobTitle || `${appDoc.jobCategory} Specialist`,
      skills: (appDoc.skills || []).map((s: string) => ({ name: s, score: 90 })),
      experienceYears: appDoc.experienceYears,
      countryPreference: [appDoc.preferredCountry],
      photoUrl: appDoc.photoUrl,
      cvUrl: appDoc.cvUrl,
      summary:
        appDoc.coverNote ||
        `Converted from online application ${appDoc.applicationId}. Passport: ${appDoc.passportStatus}, Medical: ${appDoc.medicalStatus}.`,
      visibleOnWebsite: true,
      availabilityStatus: 'Available',
      visaStatus: 'Not Started',
      documentsReceived: appDoc.passportStatus === 'Valid Passport',
    },
    actor,
    ipAddress
  );

  if (mode === 'mongodb') {
    await Application.findOneAndUpdate(
      { applicationId: appDoc.applicationId },
      { $set: { status: 'Converted', convertedWorkerId: newWorker.workerId } }
    );
  } else {
    const store = ensureLocalStore();
    const idx = store.applications.findIndex((a) => a.applicationId === appDoc.applicationId);
    if (idx !== -1) {
      store.applications[idx].status = 'Converted';
      store.applications[idx].convertedWorkerId = newWorker.workerId;
      persistLocalStore(store);
    }
  }

  await recordAuditLog({
    action: 'APPLICATION_CONVERTED_TO_WORKER',
    category: 'APPLICATION',
    actor,
    targetType: 'Application',
    targetId: appDoc.applicationId,
    details: `Converted applicant ${appDoc.fullName} (${appDoc.applicationId}) to Master Worker Registry as ${newWorker.workerId}`,
    ipAddress,
  });

  return newWorker;
}

export async function updateEmployerRequestStatus(
  requestId: string,
  status: string,
  actor: AdminTokenPayload,
  ipAddress: string
) {
  const { mode } = await connectToDatabase();
  let updated: any = null;

  if (mode === 'mongodb') {
    updated = await EmployerRequest.findOneAndUpdate(
      { $or: [{ requestId }, { _id: requestId }] },
      { $set: { status } },
      { new: true }
    ).lean();
  } else {
    const store = ensureLocalStore();
    const idx = store.employerRequests.findIndex(
      (r) => r.requestId === requestId || r._id === requestId
    );
    if (idx !== -1) {
      store.employerRequests[idx].status = status as any;
      persistLocalStore(store);
      updated = store.employerRequests[idx];
    }
  }

  if (updated) {
    await recordAuditLog({
      action: 'EMPLOYER_REQUEST_STATUS_CHANGED',
      category: 'EMPLOYER_REQUEST',
      actor,
      targetType: 'EmployerRequest',
      targetId: updated.requestId,
      details: `Updated employer inquiry ${updated.requestId} (${updated.companyName}) to status: ${status}`,
      ipAddress,
    });
  }

  return updated;
}

export async function getAdminAuditLogs() {
  const { mode } = await connectToDatabase();
  if (mode === 'mongodb') {
    return AuditLog.find().sort({ createdAt: -1 }).limit(200).lean();
  }
  return ensureLocalStore().auditLogs;
}

// ============================================================================
// PORTAL 4: VISA INQUIRIES & DEDICATED CLIENT TRACKING CRM FUNCTIONS
// ============================================================================

export async function getAdminAllVisaInquiries() {
  const { mode } = await connectToDatabase();
  if (mode === 'mongodb') {
    const docs = await VisaInquiry.find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => decryptSensitiveRecordFields(d));
  }
  return (ensureLocalStore().visaInquiries || []).map((v) =>
    decryptSensitiveRecordFields(v)
  );
}

export async function createAdminVisaInquiry(
  data: Record<string, any>,
  actor: AdminTokenPayload,
  ipAddress: string
) {
  const { mode } = await connectToDatabase();
  const store = ensureLocalStore();
  const nextNum = (store.visaInquiries?.length || 0) + 1;
  const inquiryId = `AW-VISA-2026-${String(nextNum).padStart(3, '0')}`;

  const payload = {
    inquiryId,
    fullName: data.fullName,
    email: data.email || `${inquiryId.toLowerCase()}@client.apexworld.lk`,
    whatsappNumber: data.whatsappNumber,
    passportNumber: data.passportNumber || '',
    targetCountry: data.targetCountry,
    visaCategory: data.visaCategory,
    visaStatus: data.visaStatus || 'In Progress',
    documentsReceived: Boolean(data.documentsReceived ?? false),
    receivedDocuments: Array.isArray(data.receivedDocuments)
      ? data.receivedDocuments
      : ['Valid Passport', 'Application Form'],
    missingDocuments: Array.isArray(data.missingDocuments)
      ? data.missingDocuments
      : String(data.missingDocuments || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
    staffNotes: data.staffNotes || '',
    trackingTimeline: createDefaultTrackingTimeline(1, 2, actor.name),
    assignedOfficer: {
      name: actor.name,
      whatsapp: '+94 76 943 3869',
      email: 'careers@apexworldagencies.com',
    },
    clientCode: '',
    clientAccessSuspended: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const encryptedPayload = encryptSensitiveRecordFields(payload);

  let created: any;
  if (mode === 'mongodb') {
    const doc = await VisaInquiry.create(encryptedPayload);
    created = decryptSensitiveRecordFields(doc.toObject());
  } else {
    const saved = { _id: `visa-${Date.now()}`, ...encryptedPayload };
    store.visaInquiries.unshift(saved);
    persistLocalStore(store);
    created = decryptSensitiveRecordFields(saved);
  }

  await recordAuditLog({
    action: 'VISA_INQUIRY_CREATED',
    category: 'WORKER',
    actor,
    targetType: 'VisaInquiry',
    targetId: inquiryId,
    details: `Created Visa Inquiry ${inquiryId} for ${payload.fullName} (${payload.targetCountry} — ${payload.visaCategory})`,
    ipAddress,
  });

  return created;
}

function generateTempPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#';
  let out = 'Apex#';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export async function generateOrResetClientPortalLogin(params: {
  recordType: 'Worker' | 'VisaInquiry';
  recordId: string;
  modeAction: 'GENERATE' | 'RESET_PASSWORD';
  actor: AdminTokenPayload;
  ipAddress: string;
}) {
  const { mode } = await connectToDatabase();
  const store = ensureLocalStore();
  let record: any = null;

  if (mode === 'mongodb') {
    record =
      params.recordType === 'Worker'
        ? await Worker.findOne({ workerId: params.recordId }).lean()
        : await VisaInquiry.findOne({ inquiryId: params.recordId }).lean();
  } else {
    record =
      params.recordType === 'Worker'
        ? store.workers.find((w) => w.workerId === params.recordId)
        : store.visaInquiries.find((v) => v.inquiryId === params.recordId);
  }

  if (!record) return null;

  const displayName = record.name || record.fullName;
  const contactPhone = record.whatsappNumber || '';
  const existingCode = record.clientCode;
  const clientUsersCount = store.users.filter((u) => u.role === 'CLIENT').length;
  const clientCode =
    existingCode && existingCode.trim()
      ? existingCode
      : `AW-CL-2026-${String(clientUsersCount + 1).padStart(3, '0')}`;

  const clientEmail =
    (record.email && record.email.trim()) ||
    `${clientCode.toLowerCase()}@portal.apexworld.lk`;

  const tempPassword = generateTempPassword();
  const passwordHash = await hashPassword(tempPassword);

  if (mode === 'mongodb') {
    const existingUser = await User.findOne({
      $or: [{ clientCode }, { linkedRecordId: params.recordId, role: 'CLIENT' }],
    });
    if (existingUser) {
      await User.updateOne(
        { _id: existingUser._id },
        {
          $set: {
            passwordHash,
            mustChangePassword: true,
            isActive: true,
          },
        }
      );
    } else {
      await User.create({
        name: displayName,
        email: clientEmail,
        phone: contactPhone,
        passwordHash,
        role: 'CLIENT',
        isActive: true,
        clientCode,
        linkedRecordType: params.recordType,
        linkedRecordId: params.recordId,
        mustChangePassword: true,
      });
    }

    if (params.recordType === 'Worker') {
      await Worker.updateOne(
        { workerId: params.recordId },
        { $set: { clientCode, clientAccessSuspended: false } }
      );
    } else {
      await VisaInquiry.updateOne(
        { inquiryId: params.recordId },
        { $set: { clientCode, clientAccessSuspended: false } }
      );
    }
  } else {
    const uIdx = store.users.findIndex(
      (u) =>
        u.role === 'CLIENT' &&
        (u.clientCode === clientCode || u.linkedRecordId === params.recordId)
    );
    if (uIdx !== -1) {
      store.users[uIdx].passwordHash = passwordHash;
      store.users[uIdx].mustChangePassword = true;
      store.users[uIdx].isActive = true;
      store.users[uIdx].updatedAt = new Date().toISOString();
    } else {
      store.users.push({
        _id: `user-client-${Date.now()}`,
        name: displayName,
        email: clientEmail,
        phone: contactPhone,
        passwordHash,
        role: 'CLIENT',
        isActive: true,
        clientCode,
        linkedRecordType: params.recordType,
        linkedRecordId: params.recordId,
        mustChangePassword: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
    record.clientCode = clientCode;
    record.clientAccessSuspended = false;
    persistLocalStore(store);
  }

  await recordAuditLog({
    action:
      params.modeAction === 'RESET_PASSWORD'
        ? 'CLIENT_PORTAL_PASSWORD_RESET'
        : 'CLIENT_PORTAL_LOGIN_PROVISIONED',
    category: 'AUTH',
    actor: params.actor,
    targetType: params.recordType,
    targetId: params.recordId,
    details: `${
      params.modeAction === 'RESET_PASSWORD' ? 'Reset temporary password' : 'Provisioned Client Portal login'
    } for ${displayName} (${clientCode})`,
    ipAddress: params.ipAddress,
  });

  return {
    clientCode,
    email: clientEmail,
    phone: contactPhone,
    name: displayName,
    tempPassword,
    recordId: params.recordId,
    recordType: params.recordType,
  };
}

export async function toggleClientPortalSuspension(params: {
  recordType: 'Worker' | 'VisaInquiry';
  recordId: string;
  suspend: boolean;
  actor: AdminTokenPayload;
  ipAddress: string;
}) {
  const { mode } = await connectToDatabase();
  const store = ensureLocalStore();

  if (mode === 'mongodb') {
    await User.updateMany(
      { linkedRecordId: params.recordId, role: 'CLIENT' },
      { $set: { isActive: !params.suspend } }
    );
    if (params.recordType === 'Worker') {
      await Worker.updateOne(
        { workerId: params.recordId },
        { $set: { clientAccessSuspended: params.suspend } }
      );
    } else {
      await VisaInquiry.updateOne(
        { inquiryId: params.recordId },
        { $set: { clientAccessSuspended: params.suspend } }
      );
    }
  } else {
    store.users.forEach((u) => {
      if (u.role === 'CLIENT' && u.linkedRecordId === params.recordId) {
        u.isActive = !params.suspend;
      }
    });
    const list = params.recordType === 'Worker' ? store.workers : store.visaInquiries;
    const item = list.find(
      (r) => r.workerId === params.recordId || r.inquiryId === params.recordId
    );
    if (item) {
      item.clientAccessSuspended = params.suspend;
    }
    persistLocalStore(store);
  }

  await recordAuditLog({
    action: params.suspend ? 'CLIENT_ACCESS_SUSPENDED' : 'CLIENT_ACCESS_RESTORED',
    category: 'AUTH',
    actor: params.actor,
    targetType: params.recordType,
    targetId: params.recordId,
    details: `${params.suspend ? 'Suspended' : 'Restored'} Client Tracking Portal access for ${params.recordId}`,
    ipAddress: params.ipAddress,
  });

  return { suspended: params.suspend };
}

export async function updateRecordTrackingTimeline(params: {
  recordType: 'Worker' | 'VisaInquiry';
  recordId: string;
  trackingTimeline: TrackingTimelineItem[];
  receivedDocuments?: string[];
  missingDocuments?: string[];
  visaStatus?: string;
  actor: AdminTokenPayload;
  ipAddress: string;
}) {
  const { mode } = await connectToDatabase();
  const store = ensureLocalStore();
  let updated: any = null;

  const updates: Record<string, any> = {
    trackingTimeline: params.trackingTimeline,
    updatedAt: new Date().toISOString(),
  };
  if (params.receivedDocuments) {
    updates.receivedDocuments = params.receivedDocuments;
  }
  if (params.missingDocuments) {
    updates.missingDocuments = params.missingDocuments;
    updates.documentsReceived = params.missingDocuments.length === 0;
  }
  if (params.visaStatus) {
    updates.visaStatus = params.visaStatus;
  }

  if (mode === 'mongodb') {
    updated =
      params.recordType === 'Worker'
        ? await Worker.findOneAndUpdate(
            { workerId: params.recordId },
            { $set: updates },
            { new: true }
          ).lean()
        : await VisaInquiry.findOneAndUpdate(
            { inquiryId: params.recordId },
            { $set: updates },
            { new: true }
          ).lean();
  } else {
    const list = params.recordType === 'Worker' ? store.workers : store.visaInquiries;
    const idx = list.findIndex(
      (r) => r.workerId === params.recordId || r.inquiryId === params.recordId
    );
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updates };
      persistLocalStore(store);
      updated = list[idx];
    }
  }

  if (updated) {
    await recordAuditLog({
      action: 'TRACKING_TIMELINE_UPDATED',
      category: 'WORKER',
      actor: params.actor,
      targetType: params.recordType,
      targetId: params.recordId,
      details: `Updated live tracking timeline & documents for ${params.recordId}`,
      ipAddress: params.ipAddress,
    });
  }

  return updated;
}

export async function findClientUserByIdentifier(identifier: string) {
  const { mode } = await connectToDatabase();
  const clean = identifier.trim();
  const lower = clean.toLowerCase();

  if (mode === 'mongodb') {
    return User.findOne({
      role: 'CLIENT',
      $or: [
        { clientCode: clean.toUpperCase() },
        { email: lower },
        { phone: clean },
      ],
    })
      .select('+passwordHash')
      .lean();
  }

  const store = ensureLocalStore();
  return (
    store.users.find(
      (u) =>
        u.role === 'CLIENT' &&
        (u.clientCode?.toUpperCase() === clean.toUpperCase() ||
          u.email?.toLowerCase() === lower ||
          u.phone === clean)
    ) || null
  );
}

/**
 * ZERO IDOR PROJECTION:
 * Extracts linked record ONLY from verified JWT session payload.
 * Never exposes internal `notes` or `staffNotes`.
 */
export async function getClientPortalDashboardData(session: ClientTokenPayload) {
  const { mode } = await connectToDatabase();
  const store = ensureLocalStore();

  let user: any = null;
  let record: any = null;

  if (mode === 'mongodb') {
    user = await User.findById(session.userId).lean();
    if (!user || !user.isActive || user.role !== 'CLIENT') return null;
    record =
      session.linkedRecordType === 'Worker'
        ? await Worker.findOne({ workerId: session.linkedRecordId }).lean()
        : await VisaInquiry.findOne({ inquiryId: session.linkedRecordId }).lean();
  } else {
    user = store.users.find(
      (u) =>
        String(u._id) === session.userId ||
        (u.role === 'CLIENT' && u.clientCode === session.clientCode)
    );
    if (!user || !user.isActive || user.role !== 'CLIENT') return null;
    record =
      session.linkedRecordType === 'Worker'
        ? store.workers.find((w) => w.workerId === session.linkedRecordId)
        : store.visaInquiries.find((v) => v.inquiryId === session.linkedRecordId);
  }

  if (!record || record.clientAccessSuspended) return null;

  const settings = store.settings;

  const timeline =
    Array.isArray(record.trackingTimeline) && record.trackingTimeline.length > 0
      ? record.trackingTimeline
      : createDefaultTrackingTimeline(1, 2, 'Apex Recruitment Desk');

  return {
    client: {
      clientCode: session.clientCode,
      name: record.name || record.fullName,
      email: user.email,
      mustChangePassword: Boolean(user.mustChangePassword),
      recordType: session.linkedRecordType,
      referenceId: session.linkedRecordId,
      targetCountry:
        record.targetCountry ||
        record.deployedCountry ||
        (record.countryPreference && record.countryPreference[0]) ||
        'United Arab Emirates',
      category: record.visaCategory || `${record.jobCategory} — ${record.roleTitle}`,
      visaStatus: record.visaStatus || 'In Progress',
      receivedDocuments: record.receivedDocuments || [
        'Valid Sri Lankan Passport',
        'Application Dossier',
      ],
      missingDocuments: record.missingDocuments || [],
      assignedOfficer: record.assignedOfficer || {
        name: 'Nadeesha Perera',
        whatsapp: settings?.whatsappNumber || '+94 76 943 3869',
        email: settings?.officeEmail || 'careers@apexworldagencies.com',
      },
      trackingTimeline: timeline.map((t: any) => ({
        stage: t.stage,
        status: t.status,
        updatedAt: t.updatedAt,
        publicNote: t.publicNote || '',
        updatedBy: t.updatedBy || 'Apex Officer',
      })),
    },
    officeWhatsApp: settings?.whatsappNumber || '+94 76 943 3869',
  };
}

export async function updateClientPassword(
  session: ClientTokenPayload,
  newPlainPassword: string
) {
  const { mode } = await connectToDatabase();
  const passwordHash = await hashPassword(newPlainPassword);

  if (mode === 'mongodb') {
    await User.updateOne(
      { _id: session.userId, role: 'CLIENT' },
      { $set: { passwordHash, mustChangePassword: false } }
    );
    return true;
  }

  const store = ensureLocalStore();
  const idx = store.users.findIndex(
    (u) =>
      u.role === 'CLIENT' &&
      (String(u._id) === session.userId || u.clientCode === session.clientCode)
  );
  if (idx !== -1) {
    store.users[idx].passwordHash = passwordHash;
    store.users[idx].mustChangePassword = false;
    store.users[idx].updatedAt = new Date().toISOString();
    persistLocalStore(store);
    return true;
  }
  return false;
}

// ============================================================================
// ZERO-TRUST SECURITY: 2FA, SESSION REVOCATION & SUSPICIOUS LOGIN TELEMETRY
// ============================================================================

export async function findUserByIdWithSecrets(userId: string) {
  const { mode } = await connectToDatabase();
  if (mode === 'mongodb') {
    const doc = await User.findById(userId)
      .select('+passwordHash +twoFactorSecret +twoFactorBackupCodes')
      .lean();
    if (doc) return doc;
  }
  const store = ensureLocalStore();
  return store.users.find((u) => String(u._id) === String(userId)) || null;
}

export async function recordAdminLoginDeviceCheck(params: {
  userId: string;
  ip: string;
  userAgent: string;
}): Promise<{
  isSuspiciousNewDevice: boolean;
  previousIp: string;
  previousUserAgent: string;
  superAdminEmails: string[];
}> {
  const { mode } = await connectToDatabase();
  const store = ensureLocalStore();

  let previousIp = '';
  let previousUserAgent = '';
  let superAdminEmails: string[] = [];

  if (mode === 'mongodb') {
    const existing = await User.findById(params.userId).lean();
    previousIp = existing?.lastLoginIp || '';
    previousUserAgent = existing?.lastLoginUserAgent || '';
    await User.updateOne(
      { _id: params.userId },
      {
        $set: {
          lastLogin: new Date(),
          lastLoginIp: params.ip,
          lastLoginUserAgent: params.userAgent,
        },
      }
    );
    const admins = await User.find({ role: 'SUPER_ADMIN', isActive: true })
      .select('email')
      .lean();
    superAdminEmails = admins.map((a) => a.email).filter(Boolean);
  } else {
    const idx = store.users.findIndex((u) => String(u._id) === String(params.userId));
    if (idx !== -1) {
      previousIp = store.users[idx].lastLoginIp || '';
      previousUserAgent = store.users[idx].lastLoginUserAgent || '';
      store.users[idx].lastLogin = new Date().toISOString();
      store.users[idx].lastLoginIp = params.ip;
      store.users[idx].lastLoginUserAgent = params.userAgent;
      persistLocalStore(store);
    }
    superAdminEmails = store.users
      .filter((u) => u.role === 'SUPER_ADMIN' && u.isActive !== false)
      .map((u) => u.email)
      .filter(Boolean);
  }

  const hadBaseline = Boolean(previousIp || previousUserAgent);
  const ipChanged = Boolean(previousIp && previousIp !== params.ip);
  const uaChanged = Boolean(previousUserAgent && previousUserAgent !== params.userAgent);

  return {
    isSuspiciousNewDevice: hadBaseline && (ipChanged || uaChanged),
    previousIp,
    previousUserAgent,
    superAdminEmails,
  };
}

export async function saveAdminTwoFactorSetup(params: {
  userId: string;
  plainSecret: string;
  hashedBackupCodes: string[];
  enabled: boolean;
}) {
  const { mode } = await connectToDatabase();
  const encryptedSecret = params.plainSecret ? encryptField(params.plainSecret) : '';

  if (mode === 'mongodb') {
    await User.updateOne(
      { _id: params.userId },
      {
        $set: {
          twoFactorEnabled: params.enabled,
          twoFactorSecret: encryptedSecret,
          twoFactorBackupCodes: params.hashedBackupCodes,
        },
      }
    );
    return true;
  }

  const store = ensureLocalStore();
  const idx = store.users.findIndex((u) => String(u._id) === String(params.userId));
  if (idx !== -1) {
    store.users[idx].twoFactorEnabled = params.enabled;
    store.users[idx].twoFactorSecret = encryptedSecret;
    store.users[idx].twoFactorBackupCodes = params.hashedBackupCodes;
    store.users[idx].updatedAt = new Date().toISOString();
    persistLocalStore(store);
    return true;
  }
  return false;
}

export function getDecryptedUserTwoFactorSecret(user: any): string {
  if (!user?.twoFactorSecret) return '';
  return decryptField(user.twoFactorSecret);
}

export async function updateUserBackupCodes(userId: string, remainingHashes: string[]) {
  const { mode } = await connectToDatabase();
  if (mode === 'mongodb') {
    await User.updateOne(
      { _id: userId },
      { $set: { twoFactorBackupCodes: remainingHashes } }
    );
    return;
  }
  const store = ensureLocalStore();
  const idx = store.users.findIndex((u) => String(u._id) === String(userId));
  if (idx !== -1) {
    store.users[idx].twoFactorBackupCodes = remainingHashes;
    persistLocalStore(store);
  }
}

export async function getAdminAllUsers() {
  const { mode } = await connectToDatabase();
  if (mode === 'mongodb') {
    const docs = await User.find().sort({ role: 1, createdAt: -1 }).lean();
    return docs.map((u) => ({
      _id: String(u._id),
      name: u.name,
      email: u.email,
      role: u.role,
      isActive: u.isActive !== false,
      tokenVersion: u.tokenVersion ?? 0,
      twoFactorEnabled: Boolean(u.twoFactorEnabled),
      clientCode: u.clientCode || '',
      lastLogin: u.lastLogin || null,
      lastLoginIp: u.lastLoginIp || '',
      lastLoginUserAgent: u.lastLoginUserAgent || '',
    }));
  }

  const store = ensureLocalStore();
  return store.users.map((u: any) => ({
    _id: String(u._id),
    name: u.name,
    email: u.email,
    role: u.role,
    isActive: u.isActive !== false,
    tokenVersion: u.tokenVersion ?? 0,
    twoFactorEnabled: Boolean(u.twoFactorEnabled),
    clientCode: u.clientCode || '',
    lastLogin: u.lastLogin || null,
    lastLoginIp: u.lastLoginIp || '',
    lastLoginUserAgent: u.lastLoginUserAgent || '',
  }));
}

export async function revokeAllUserSessions(params: {
  targetUserId: string;
  actor: AdminTokenPayload;
  ipAddress: string;
}) {
  const { mode } = await connectToDatabase();
  let targetUser: any = null;

  if (mode === 'mongodb') {
    targetUser = await User.findByIdAndUpdate(
      params.targetUserId,
      { $inc: { tokenVersion: 1 } },
      { new: true }
    ).lean();
  } else {
    const store = ensureLocalStore();
    const idx = store.users.findIndex(
      (u) => String(u._id) === String(params.targetUserId)
    );
    if (idx !== -1) {
      store.users[idx].tokenVersion = Number(store.users[idx].tokenVersion || 0) + 1;
      store.users[idx].updatedAt = new Date().toISOString();
      persistLocalStore(store);
      targetUser = store.users[idx];
    }
  }

  if (!targetUser) return null;

  invalidateUserTokenCache(String(targetUser._id));

  await recordAuditLog({
    action: 'FORCE_LOGOUT_ALL_DEVICES',
    category: 'AUTH',
    actor: params.actor,
    targetType: 'User',
    targetId: String(targetUser._id),
    details: `Force-revoked all active sessions for ${targetUser.name} (${targetUser.email}) — tokenVersion bumped to ${targetUser.tokenVersion}`,
    ipAddress: params.ipAddress,
  });

  return targetUser;
}

export async function setUserAccountActiveState(params: {
  targetUserId: string;
  isActive: boolean;
  actor: AdminTokenPayload;
  ipAddress: string;
}) {
  const { mode } = await connectToDatabase();
  let targetUser: any = null;

  if (mode === 'mongodb') {
    targetUser = await User.findByIdAndUpdate(
      params.targetUserId,
      { $set: { isActive: params.isActive }, $inc: { tokenVersion: 1 } },
      { new: true }
    ).lean();
  } else {
    const store = ensureLocalStore();
    const idx = store.users.findIndex(
      (u) => String(u._id) === String(params.targetUserId)
    );
    if (idx !== -1) {
      store.users[idx].isActive = params.isActive;
      store.users[idx].tokenVersion = Number(store.users[idx].tokenVersion || 0) + 1;
      store.users[idx].updatedAt = new Date().toISOString();
      persistLocalStore(store);
      targetUser = store.users[idx];
    }
  }

  if (!targetUser) return null;

  invalidateUserTokenCache(String(targetUser._id));

  await recordAuditLog({
    action: params.isActive ? 'USER_ACCOUNT_REACTIVATED' : 'USER_ACCOUNT_SUSPENDED',
    category: 'AUTH',
    actor: params.actor,
    targetType: 'User',
    targetId: String(targetUser._id),
    details: `${params.isActive ? 'Reactivated' : 'Suspended'} account ${targetUser.name} (${targetUser.email})`,
    ipAddress: params.ipAddress,
  });

  return targetUser;
}

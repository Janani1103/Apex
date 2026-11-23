import { connectToDatabase, ensureLocalStore, persistLocalStore } from '../lib/mongodb';
import {
  INITIAL_SITE_SETTINGS,
  INITIAL_USERS,
  INITIAL_WORKERS,
  INITIAL_JOBS,
  INITIAL_APPLICATIONS,
  INITIAL_EMPLOYER_REQUESTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_VISA_INQUIRIES,
} from '../lib/seedData';

async function runSeed() {
  console.log('🚀 Starting Apex World Foreign Employment Agencies Database Seeder...');
  const { mode } = await connectToDatabase();
  console.log(`✅ Connected in [${mode.toUpperCase()}] persistence mode.`);

  const store = ensureLocalStore();
  store.settings = structuredClone(INITIAL_SITE_SETTINGS);
  store.users = structuredClone(INITIAL_USERS);
  store.workers = structuredClone(INITIAL_WORKERS);
  store.jobs = structuredClone(INITIAL_JOBS);
  store.applications = structuredClone(INITIAL_APPLICATIONS);
  store.employerRequests = structuredClone(INITIAL_EMPLOYER_REQUESTS);
  store.auditLogs = structuredClone(INITIAL_AUDIT_LOGS);
  store.visaInquiries = structuredClone(INITIAL_VISA_INQUIRIES);
  persistLocalStore(store);

  console.log('✅ Seeded Default Super Admin: admin@apexworldagencies.com / ApexAdmin@2026!');
  console.log('✅ Seeded Default Staff Officer: staff@apexworldagencies.com / ApexStaff@2026!');
  console.log('✅ Seeded Demo Client Logins: AW-CL-2026-001 & AW-CL-2026-002 / ClientPass@2026!');
  console.log(`✅ Seeded Site Settings with WhatsApp: ${INITIAL_SITE_SETTINGS.whatsappNumber}`);
  console.log(`✅ Seeded ${INITIAL_WORKERS.length} Workers (Available + Placed Candidates)`);
  console.log(`✅ Seeded ${INITIAL_JOBS.length} Jobs & Foreign Employer Demands`);
  process.exit(0);
}

runSeed().catch((err) => {
  console.error('❌ Seed error:', err);
  process.exit(1);
});

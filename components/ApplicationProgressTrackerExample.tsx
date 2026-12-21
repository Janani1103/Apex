'use client';

import React from 'react';
import ApplicationProgressTracker from './ApplicationProgressTracker';
import { generateApplicationStages, ApplicationData } from '@/lib/applicationStages';

export default function ApplicationProgressTrackerExample() {
  // Example application data - in real use, this would come from your API/database
  const exampleData: ApplicationData = {
    // Initial Application & Documents
    basicApplicationDocs: true,
    policeClearance: true,
    photo: true,
    medical: true,

    // Screening & First Agreement
    firstPayment: true,
    skillTest: true,
    agreementReceived: true,

    // Additional Documentation
    additionalDocs: true,
    medicalInsurance: true,
    agreement: true,
    affidavits: true,
    securityBond: true,

    // Work Permit Stage
    secondPayment: true,
    appliedForWorkPermit: true,
    workPermitReceived: true,

    // Embassy & Visa Stage
    appliedForEmbassy: true,
    embassySeNo: 'SE-2026-1234',
    embassyENo: 'E-2026-5678',
    embassyInterviewDate: '2026-01-15',
    visaStatus: 'received',

    // Final Stage
    finalPayment: true,
    flightBooked: false,
    flewAndReceived: false,
  };

  const stages = generateApplicationStages(exampleData);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-2xl font-bold text-apex-navy mb-6">
        Application Progress Tracker
      </h2>
      <ApplicationProgressTracker stages={stages} />
    </div>
  );
}

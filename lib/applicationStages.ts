import { ApplicationStage, StageStatus } from '@/components/ApplicationProgressTracker';
import {
  FileText,
  ShieldCheck,
  Camera,
  HeartPulse,
  CreditCard,
  Award,
  FileCheck,
  Globe,
  Plane,
  UserCheck,
} from 'lucide-react';

export interface ApplicationData {
  // Initial Application & Documents
  basicApplicationDocs?: boolean;
  policeClearance?: boolean;
  photo?: boolean;
  medical?: boolean;

  // Screening & First Agreement
  firstPayment?: boolean;
  skillTest?: boolean;
  agreementReceived?: boolean;

  // Additional Documentation
  additionalDocs?: boolean;
  medicalInsurance?: boolean;
  agreement?: boolean;
  affidavits?: boolean;
  securityBond?: boolean;

  // Work Permit Stage
  secondPayment?: boolean;
  appliedForWorkPermit?: boolean;
  workPermitReceived?: boolean;

  // Embassy & Visa Stage
  appliedForEmbassy?: boolean;
  embassySeNo?: string;
  embassyENo?: string;
  embassyInterviewDate?: string;
  visaStatus?: 'pending' | 'received' | 'rejected';

  // Final Stage
  finalPayment?: boolean;
  flightBooked?: boolean;
  flewAndReceived?: boolean;
}

export function generateApplicationStages(
  data: ApplicationData
): ApplicationStage[] {
  const stages: ApplicationStage[] = [
    // Group 1: Initial Application & Documents
    {
      id: 'basic-application',
      title: 'Basic Application',
      description: 'Documents Provided',
      status: data.basicApplicationDocs ? 'completed' : 'pending',
      icon: <FileText className="w-5 h-5" />,
    },
    {
      id: 'police-clearance',
      title: 'Police Clearance',
      description: 'Certification Complete',
      status: data.policeClearance ? 'completed' : 'pending',
      icon: <ShieldCheck className="w-5 h-5" />,
    },
    {
      id: 'photo',
      title: 'Photo',
      description: 'Profile Photo Submitted',
      status: data.photo ? 'completed' : 'pending',
      icon: <Camera className="w-5 h-5" />,
    },
    {
      id: 'medical',
      title: 'Medical',
      description: 'Medical Report Submitted',
      status: data.medical ? 'completed' : 'pending',
      icon: <HeartPulse className="w-5 h-5" />,
    },

    // Group 2: Screening & First Agreement
    {
      id: 'first-payment',
      title: 'First Payment',
      description: 'Initial Payment Complete',
      status: data.firstPayment ? 'completed' : 'pending',
      icon: <CreditCard className="w-5 h-5" />,
    },
    {
      id: 'skill-test',
      title: 'Skill Test',
      description: 'Test Faced and Selected',
      status: data.skillTest ? 'completed' : 'pending',
      icon: <Award className="w-5 h-5" />,
    },
    {
      id: 'agreement-received',
      title: 'Agreement Received',
      description: 'Employment Agreement Signed',
      status: data.agreementReceived ? 'completed' : 'pending',
      icon: <FileCheck className="w-5 h-5" />,
    },

    // Group 3: Additional Documentation
    {
      id: 'additional-docs',
      title: 'Additional Documents',
      description: 'All Required Docs Provided',
      status: data.additionalDocs ? 'completed' : 'pending',
      icon: <FileText className="w-5 h-5" />,
    },
    {
      id: 'medical-insurance',
      title: 'Medical Insurance',
      description: 'Insurance Coverage Secured',
      status: data.medicalInsurance ? 'completed' : 'pending',
      icon: <HeartPulse className="w-5 h-5" />,
    },
    {
      id: 'agreement-final',
      title: 'Final Agreement',
      description: 'Signed Agreement Complete',
      status: data.agreement ? 'completed' : 'pending',
      icon: <FileCheck className="w-5 h-5" />,
    },
    {
      id: 'affidavits',
      title: 'Affidavits',
      description: 'Legal Affidavits Submitted',
      status: data.affidavits ? 'completed' : 'pending',
      icon: <FileText className="w-5 h-5" />,
    },
    {
      id: 'security-bond',
      title: 'Security Bond',
      description: 'Security Bond Deposited',
      status: data.securityBond ? 'completed' : 'pending',
      icon: <ShieldCheck className="w-5 h-5" />,
    },

    // Group 4: Work Permit Stage
    {
      id: 'second-payment',
      title: 'Second Payment',
      description: 'Second Payment Complete',
      status: data.secondPayment ? 'completed' : 'pending',
      icon: <CreditCard className="w-5 h-5" />,
    },
    {
      id: 'applied-work-permit',
      title: 'Applied for Work Permit',
      description: 'Work Permit Application Submitted',
      status: data.appliedForWorkPermit ? 'completed' : 'pending',
      icon: <Globe className="w-5 h-5" />,
    },
    {
      id: 'work-permit-received',
      title: 'Work Permit Received',
      description: 'Work Permit Issued',
      status: data.workPermitReceived ? 'completed' : 'pending',
      icon: <Globe className="w-5 h-5" />,
    },

    // Group 5: Embassy & Visa Stage
    {
      id: 'applied-embassy',
      title: 'Applied for Embassy',
      description: data.appliedForEmbassy
        ? `SE No: ${data.embassySeNo || 'N/A'} | E No: ${data.embassyENo || 'N/A'}`
        : 'SE No. & E No. Required',
      status: data.appliedForEmbassy ? 'completed' : 'pending',
      icon: <Globe className="w-5 h-5" />,
    },
    {
      id: 'embassy-interview',
      title: 'Embassy Interview',
      description: data.embassyInterviewDate
        ? `Interview Date: ${data.embassyInterviewDate}`
        : 'Interview Date Pending',
      status: data.embassyInterviewDate ? 'completed' : 'pending',
      icon: <Globe className="w-5 h-5" />,
      date: data.embassyInterviewDate,
    },
    {
      id: 'visa-status',
      title: 'Visa Status',
      description: data.visaStatus === 'received' ? 'Visa Received' : data.visaStatus === 'rejected' ? 'Visa Rejected' : 'Visa Pending',
      status: data.visaStatus === 'received' ? 'completed' : data.visaStatus === 'rejected' ? 'rejected' : 'pending',
      icon: <Globe className="w-5 h-5" />,
    },

    // Group 6: Final Stage
    {
      id: 'final-payment',
      title: 'Final Payment',
      description: 'Final Payment Complete',
      status: data.finalPayment ? 'completed' : 'pending',
      icon: <CreditCard className="w-5 h-5" />,
    },
    {
      id: 'flight-booked',
      title: 'Flight Booked',
      description: 'Flight Ticket Confirmed',
      status: data.flightBooked ? 'completed' : 'pending',
      icon: <Plane className="w-5 h-5" />,
    },
    {
      id: 'deployment',
      title: 'Deployment',
      description: 'Flew and Received by Company',
      status: data.flewAndReceived ? 'completed' : 'pending',
      icon: <UserCheck className="w-5 h-5" />,
    },
  ];

  return stages;
}

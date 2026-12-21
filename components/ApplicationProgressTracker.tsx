'use client';

import React from 'react';
import {
  CheckCircle2,
  Clock,
  XCircle,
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

export type StageStatus = 'pending' | 'in_progress' | 'completed' | 'rejected';

export interface ApplicationStage {
  id: string;
  title: string;
  description?: string;
  status: StageStatus;
  icon?: React.ReactNode;
  date?: string;
  notes?: string;
}

export interface ApplicationProgressTrackerProps {
  stages: ApplicationStage[];
  className?: string;
}

const iconMap: Record<string, React.ReactNode> = {
  'Basic Application': <FileText className="w-5 h-5" />,
  'Police Clearance': <ShieldCheck className="w-5 h-5" />,
  'Photo': <Camera className="w-5 h-5" />,
  'Medical': <HeartPulse className="w-5 h-5" />,
  'First Payment': <CreditCard className="w-5 h-5" />,
  'Skill Test': <Award className="w-5 h-5" />,
  'Agreement': <FileCheck className="w-5 h-5" />,
  'Medical Insurance': <HeartPulse className="w-5 h-5" />,
  'Affidavits': <FileText className="w-5 h-5" />,
  'Security Bond': <ShieldCheck className="w-5 h-5" />,
  'Second Payment': <CreditCard className="w-5 h-5" />,
  'Work Permit': <Globe className="w-5 h-5" />,
  'Embassy': <Globe className="w-5 h-5" />,
  'Visa': <Globe className="w-5 h-5" />,
  'Final Payment': <CreditCard className="w-5 h-5" />,
  'Flight': <Plane className="w-5 h-5" />,
  'Deployment': <UserCheck className="w-5 h-5" />,
};

function getStatusIcon(status: StageStatus) {
  switch (status) {
    case 'completed':
      return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
    case 'in_progress':
      return <Clock className="w-5 h-5 text-amber-500" />;
    case 'rejected':
      return <XCircle className="w-5 h-5 text-red-500" />;
    default:
      return <div className="w-5 h-5 rounded-full border-2 border-slate-300" />;
  }
}

function getStatusColor(status: StageStatus) {
  switch (status) {
    case 'completed':
      return 'bg-emerald-50 border-emerald-200 text-emerald-700';
    case 'in_progress':
      return 'bg-amber-50 border-amber-200 text-amber-700';
    case 'rejected':
      return 'bg-red-50 border-red-200 text-red-700';
    default:
      return 'bg-slate-50 border-slate-200 text-slate-600';
  }
}

export default function ApplicationProgressTracker({
  stages,
  className = '',
}: ApplicationProgressTrackerProps) {
  const completedCount = stages.filter((s) => s.status === 'completed').length;
  const progressPercentage = (completedCount / stages.length) * 100;

  return (
    <div className={`bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 ${className}`}>
      {/* Header with overall progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold text-apex-navy">Application Progress</h3>
          <span className="text-sm font-semibold text-apex-cobalt">
            {completedCount} of {stages.length} completed
          </span>
        </div>
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-apex-cobalt to-apex-blue rounded-full transition-all duration-500"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* Stages list */}
      <div className="space-y-4">
        {stages.map((stage, index) => (
          <div
            key={stage.id}
            className={`relative flex items-start gap-4 p-4 rounded-xl border transition-all ${
              getStatusColor(stage.status)
            }`}
          >
            {/* Stage number */}
            <div className="flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-white border-2 border-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                {index + 1}
              </div>
            </div>

            {/* Stage content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                {stage.icon || iconMap[stage.title] || <FileText className="w-4 h-4" />}
                <h4 className="font-semibold text-sm">{stage.title}</h4>
                {getStatusIcon(stage.status)}
              </div>
              {stage.description && (
                <p className="text-xs text-slate-600 mt-1">{stage.description}</p>
              )}
              {stage.date && (
                <p className="text-xs text-slate-500 mt-1">
                  <span className="font-medium">Date:</span> {stage.date}
                </p>
              )}
              {stage.notes && (
                <p className="text-xs text-slate-500 mt-1 italic">{stage.notes}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="mt-6 pt-4 border-t border-slate-200 flex flex-wrap gap-4 text-xs">
        <div className="flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span className="text-slate-600">Completed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-amber-500" />
          <span className="text-slate-600">In Progress</span>
        </div>
        <div className="flex items-center gap-1.5">
          <XCircle className="w-4 h-4 text-red-500" />
          <span className="text-slate-600">Rejected</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded-full border-2 border-slate-300" />
          <span className="text-slate-600">Pending</span>
        </div>
      </div>
    </div>
  );
}

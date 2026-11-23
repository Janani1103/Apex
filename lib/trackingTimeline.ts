export type TimelineStageStatus = 'Completed' | 'In Progress' | 'Pending';

export interface TrackingTimelineItem {
  stage: string;
  status: TimelineStageStatus;
  updatedAt: string;
  publicNote: string;
  updatedBy: string;
}

export const DEFAULT_TRACKING_STAGES = [
  'Application Registered',
  'Documents Handed Over to Office',
  'Document Verification & Medical',
  'Submitted to Embassy / Employer',
  'Visa Processing',
  'Visa Approved',
  'Flight & Departure Ready',
] as const;

export function createDefaultTrackingTimeline(
  completedUpToIndex = 1,
  inProgressIndex = 2,
  actorName = 'Apex Recruitment Desk'
): TrackingTimelineItem[] {
  const now = new Date();
  return DEFAULT_TRACKING_STAGES.map((stage, idx) => {
    let status: TimelineStageStatus = 'Pending';
    let publicNote = '';
    const date = new Date(now.getTime() - (6 - idx) * 86400000).toISOString();

    if (idx <= completedUpToIndex) {
      status = 'Completed';
      publicNote =
        idx === 0
          ? 'Your profile has been officially registered in the Apex World tracking system.'
          : `${stage} verified and completed by our Colombo office.`;
    } else if (idx === inProgressIndex) {
      status = 'In Progress';
      publicNote = `${stage} is currently underway with our processing officers.`;
    }

    return {
      stage,
      status,
      updatedAt: date,
      publicNote,
      updatedBy: actorName,
    };
  });
}

export const JobStatus = {
  ASSIGNED: 'ASSIGNED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
} as const;

export type JobStatus = (typeof JobStatus)[keyof typeof JobStatus];

export function getNextJobStatus(status: JobStatus): JobStatus | null {
  switch (status) {
    case JobStatus.ASSIGNED:
      return JobStatus.IN_PROGRESS;
    case JobStatus.IN_PROGRESS:
      return JobStatus.COMPLETED;
    case JobStatus.COMPLETED:
      return null;
  }
}
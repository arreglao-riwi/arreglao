import { getNextJobStatus, JobStatus } from './job-status.js';

describe('getNextJobStatus', () => {
  it.each([
    [JobStatus.ASSIGNED, JobStatus.IN_PROGRESS],
    [JobStatus.IN_PROGRESS, JobStatus.COMPLETED],
    [JobStatus.COMPLETED, null],
  ] as const)('returns the only next state from %s', (current, expected) => {
    expect(getNextJobStatus(current)).toBe(expected);
  });
});
import { describe, it, expect } from 'vitest';
import {
    sortByNewest,
    formatPostedDate,
    getLocationRegion,
    getDepartments,
    getLocationRegions,
    filterJobs,
} from './jobs';
import type { Job } from '../types/job';

function makeJob(slug: string, postedDate: string): Job {
    return {
        slug,
        title: `Role ${slug}`,
        department: 'Technology',
        location: 'Remote',
        type: 'Full-time',
        remote: true,
        postedDate,
        summary: 'A role.',
    };
}

describe('sortByNewest', () => {
    it('orders jobs by posted date, newest first', () => {
        const jobs = [
            makeJob('a', '2027-01-01'),
            makeJob('b', '2027-03-15'),
            makeJob('c', '2027-02-10'),
        ];
        expect(sortByNewest(jobs).map((j) => j.slug)).toEqual(['b', 'c', 'a']);
    });

    it('does not mutate the input array', () => {
        const jobs = [makeJob('a', '2027-01-01'), makeJob('b', '2027-03-15')];
        const original = jobs.map((j) => j.slug);
        sortByNewest(jobs);
        expect(jobs.map((j) => j.slug)).toEqual(original);
    });
});

describe('formatPostedDate', () => {
    it('formats an ISO date as a readable string', () => {
        expect(formatPostedDate('2027-01-05')).toBe('January 5, 2027');
    });

    it('returns the raw value when the date is unparseable', () => {
        expect(formatPostedDate('not-a-date')).toBe('not-a-date');
    });
});

/** Build a job with the given department and location for filter tests. */
function makeFilterJob(slug: string, department: string, location: string): Job {
    return { ...makeJob(slug, '2027-01-01'), department, location };
}

/** Jobs spanning several departments and regions, used by the filter tests. */
const filterJobsFixture: Job[] = [
    makeFilterJob('a', 'Technology', 'Chicago, IL, USA'),
    makeFilterJob('b', 'Finance', 'Helsinki, Finland'),
    makeFilterJob('c', 'Technology', 'Remote (US & Canada)'),
    makeFilterJob('d', 'Sales', 'Dallas, TX, USA'),
];

describe('getLocationRegion', () => {
    it('uses the last comma-separated segment', () => {
        expect(getLocationRegion('Chicago, IL, USA')).toBe('USA');
        expect(getLocationRegion('Helsinki, Finland')).toBe('Finland');
    });

    it('collapses remote locations to Remote', () => {
        expect(getLocationRegion('Remote (US & Canada)')).toBe('Remote');
    });
});

describe('filter options', () => {
    it('lists unique sorted departments', () => {
        expect(getDepartments(filterJobsFixture)).toEqual(['Finance', 'Sales', 'Technology']);
    });

    it('lists unique sorted regions', () => {
        expect(getLocationRegions(filterJobsFixture)).toEqual(['Finland', 'Remote', 'USA']);
    });
});

describe('filterJobs', () => {
    /** Extract slugs so assertions stay readable. */
    const slugs = (jobs: Job[]): string[] => jobs.map((job) => job.slug);

    it('filters by department only', () => {
        expect(slugs(filterJobs(filterJobsFixture, { department: 'Technology', location: '' }))).toEqual(['a', 'c']);
    });

    it('filters by location only', () => {
        expect(slugs(filterJobs(filterJobsFixture, { department: '', location: 'USA' }))).toEqual(['a', 'd']);
    });

    it('matches either filter when both are set', () => {
        expect(slugs(filterJobs(filterJobsFixture, { department: 'Finance', location: 'USA' }))).toEqual(['a', 'b', 'd']);
    });

    it('returns every job when filters are reset', () => {
        const result = filterJobs(filterJobsFixture, { department: '', location: '' });
        expect(result).toEqual(filterJobsFixture);
        expect(result).not.toBe(filterJobsFixture);
    });

    it('returns an empty array when nothing matches', () => {
        expect(filterJobs(filterJobsFixture, { department: 'Legal', location: 'Mars' })).toEqual([]);
    });
});
